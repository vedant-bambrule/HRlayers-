import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const PAYPAL_API_BASE =
  process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

async function getAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID!;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!;
  const res = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error("Could not authenticate with PayPal.");
  const data = await res.json();
  return data.access_token as string;
}

// Unlike Stripe (a local HMAC check), PayPal verifies webhook authenticity
// by asking PayPal's own API to confirm the transmission headers match a
// real delivery for our registered webhook id.
async function verifySignature(
  accessToken: string,
  req: VercelRequest,
  webhookEvent: unknown
): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return false;

  const res = await fetch(
    `${PAYPAL_API_BASE}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_algo: req.headers["paypal-auth-algo"],
        cert_url: req.headers["paypal-cert-url"],
        transmission_id: req.headers["paypal-transmission-id"],
        transmission_sig: req.headers["paypal-transmission-sig"],
        transmission_time: req.headers["paypal-transmission-time"],
        webhook_id: webhookId,
        webhook_event: webhookEvent,
      }),
    }
  );
  if (!res.ok) return false;
  const data = await res.json();
  return data.verification_status === "SUCCESS";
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

  const hasTransmissionHeaders =
    req.headers["paypal-transmission-id"] && req.headers["paypal-transmission-sig"];
  if (!hasTransmissionHeaders) {
    return res.status(400).json({ error: "Missing signature" });
  }

  try {
    const accessToken = await getAccessToken();
    const verified = await verifySignature(accessToken, req, req.body);
    if (!verified) {
      return res.status(400).json({ error: "Invalid signature" });
    }

    const event = req.body as {
      event_type: string;
      resource: Record<string, unknown>;
    };

    switch (event.event_type) {
      // Buyer approved the subscription — activate their account.
      case "BILLING.SUBSCRIPTION.ACTIVATED": {
        const subscriptionId = event.resource.id as string;
        const userId = event.resource.custom_id as string | undefined;
        if (!userId) break;

        await supabaseAdmin
          .from("subscriptions")
          .update({
            status: "active",
            paypal_subscription_id: subscriptionId,
            scans_used: 0,
          })
          .eq("user_id", userId);
        break;
      }

      // Fires on every successful renewal charge (monthly/annual).
      case "PAYMENT.SALE.COMPLETED": {
        const subscriptionId = event.resource.billing_agreement_id as
          | string
          | undefined;
        if (!subscriptionId) break;

        let currentPeriodEnd: string | null = null;
        try {
          const detailRes = await fetch(
            `${PAYPAL_API_BASE}/v1/billing/subscriptions/${subscriptionId}`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          const detail = await detailRes.json();
          currentPeriodEnd = detail?.billing_info?.next_billing_time ?? null;
        } catch {
          // Non-fatal — activation still proceeds without a period end.
        }

        const { data: row } = await supabaseAdmin
          .from("subscriptions")
          .update({
            status: "active",
            current_period_end: currentPeriodEnd,
            scans_used: 0,
          })
          .eq("paypal_subscription_id", subscriptionId)
          .select("email, plan")
          .maybeSingle();

        if (row?.email) {
          await sendEmail(
            row.email,
            "Your Inhouse subscription renewed",
            `<p>Your ${row.plan} plan renewed successfully. Your compliance scanner stays active — nothing else to do.</p>`
          );
        }
        break;
      }

      case "PAYMENT.SALE.DENIED": {
        const subscriptionId = event.resource.billing_agreement_id as
          | string
          | undefined;
        if (!subscriptionId) break;

        const { data: row } = await supabaseAdmin
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("paypal_subscription_id", subscriptionId)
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

      case "BILLING.SUBSCRIPTION.SUSPENDED": {
        const subscriptionId = event.resource.id as string;
        await supabaseAdmin
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("paypal_subscription_id", subscriptionId);
        break;
      }

      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.EXPIRED": {
        const subscriptionId = event.resource.id as string;
        await supabaseAdmin
          .from("subscriptions")
          .update({ status: "cancelled" })
          .eq("paypal_subscription_id", subscriptionId);
        break;
      }

      default:
        break; // Ignore event types we don't act on.
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("paypal-webhook processing error:", err);
    // Still 200 — PayPal retries on non-2xx, and retrying past a DB write
    // that already succeeded (just a logging/email failure) isn't useful.
    return res.status(200).json({ received: true, note: "logged error" });
  }
}
