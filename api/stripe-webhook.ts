import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

// Stripe's signature is computed over the exact raw request bytes, so we
// must disable Vercel's automatic JSON body parsing and hand Stripe's SDK
// the untouched body — parsing-then-restringifying can change whitespace
// and silently break verification.
export const config = {
  api: { bodyParser: false },
};

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

function readRawBody(req: VercelRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // Optional — silently skip until this is configured.
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "Inhouse <onboarding@resend.dev>",
        to,
        subject,
        html,
      }),
    });
  } catch (err) {
    console.error("Failed to send notification email:", err);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set.");
    return res.status(500).json({ error: "Webhook not configured." });
  }

  const signature = req.headers["stripe-signature"];
  if (!signature || typeof signature !== "string") {
    return res.status(400).json({ error: "Missing signature" });
  }

  const rawBody = await readRawBody(req);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe signature verification failed:", err);
    return res.status(400).json({ error: "Invalid signature" });
  }

  try {
    switch (event.type) {
      // First payment succeeds right after checkout — attach the Stripe
      // subscription/customer ids to this user's row and activate them.
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;
        if (!userId) break;

        await supabaseAdmin
          .from("subscriptions")
          .update({
            status: "active",
            stripe_customer_id: (session.customer as string) ?? null,
            stripe_subscription_id: (session.subscription as string) ?? null,
            scans_used: 0,
          })
          .eq("user_id", userId);
        break;
      }

      // Fires on every successful renewal charge (monthly/annual).
      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = invoice.subscription as string | null;
        if (!subscriptionId) break;

        const periodEnd = invoice.lines?.data?.[0]?.period?.end;
        const currentPeriodEnd = periodEnd
          ? new Date(periodEnd * 1000).toISOString()
          : null;

        const { data: row } = await supabaseAdmin
          .from("subscriptions")
          .update({
            status: "active",
            current_period_end: currentPeriodEnd,
            scans_used: 0,
          })
          .eq("stripe_subscription_id", subscriptionId)
          .select("email, plan")
          .maybeSingle();

        // Skip the "renewed" email on the very first invoice — that's the
        // initial purchase, already covered by the checkout success page.
        if (row?.email && invoice.billing_reason === "subscription_cycle") {
          await sendEmail(
            row.email,
            "Your Inhouse subscription renewed",
            `<p>Your ${row.plan} plan renewed successfully. Your compliance scanner stays active — nothing else to do.</p>`
          );
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = invoice.subscription as string | null;
        if (!subscriptionId) break;

        const { data: row } = await supabaseAdmin
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("stripe_subscription_id", subscriptionId)
          .select("email")
          .maybeSingle();

        if (row?.email) {
          await sendEmail(
            row.email,
            "Action needed: your Inhouse payment didn't go through",
            `<p>We couldn't process your last renewal. Log back in to Inhouse and update your payment method to keep your compliance scanner active.</p>`
          );
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await supabaseAdmin
          .from("subscriptions")
          .update({ status: "cancelled" })
          .eq("stripe_subscription_id", subscription.id);
        break;
      }

      default:
        break; // Ignore event types we don't act on.
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("stripe-webhook processing error:", err);
    // Still 200 — Stripe retries on non-2xx, and retrying past a DB write
    // that already succeeded (just a logging/email failure) isn't useful.
    return res.status(200).json({ received: true, note: "logged error" });
  }
}
