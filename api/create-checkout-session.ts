import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const PRICE_ENV_MAP: Record<string, Record<string, string | undefined>> = {
  starter: {
    monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    annually: process.env.STRIPE_PRICE_STARTER_ANNUAL,
  },
  professional: {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
    annually: process.env.STRIPE_PRICE_PRO_ANNUAL,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : null;
    if (!token) {
      return res.status(401).json({ error: "Missing Authorization header" });
    }

    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }

    const { plan, billingPeriod, origin } = req.body as {
      plan?: string;
      billingPeriod?: string;
      origin?: string;
    };
    if (plan !== "starter" && plan !== "professional") {
      return res.status(400).json({ error: "Unknown plan" });
    }
    const period = billingPeriod === "annually" ? "annually" : "monthly";

    const priceId = PRICE_ENV_MAP[plan][period];
    if (!priceId) {
      return res.status(500).json({
        error: `Stripe price id not configured for ${plan}/${period}. Set the matching env var (see .env.example) and create the price in the Stripe dashboard.`,
      });
    }
    if (!process.env.STRIPE_SECRET_KEY) {
      return res
        .status(500)
        .json({ error: "Stripe secret key is not configured on the server." });
    }

    const baseUrl =
      origin || `https://${req.headers.host}` || "http://localhost:3000";

    // Reuse an existing Stripe customer for this user if we already made
    // one (e.g. they're upgrading or retrying after a cancelled session),
    // otherwise let Stripe create one from scratch.
    const { data: existingRow } = await supabaseAdmin
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: existingRow?.stripe_customer_id || undefined,
      customer_email: existingRow?.stripe_customer_id ? undefined : user.email,
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        metadata: { supabase_user_id: user.id, plan, billing_period: period },
      },
      success_url: `${baseUrl}/dashboard?justPaid=1`,
      cancel_url: `${baseUrl}/checkout?plan=${plan}&period=${period}`,
    });

    // Upsert a pending row now; the webhook flips it to "active" once
    // Stripe confirms checkout.session.completed. This means retrying
    // checkout after an abandoned session won't create duplicate rows.
    const { error: upsertError } = await supabaseAdmin
      .from("subscriptions")
      .upsert(
        {
          user_id: user.id,
          email: user.email,
          plan,
          billing_period: period,
          status: "pending",
          scans_used: 0,
        },
        { onConflict: "user_id" }
      );

    if (upsertError) {
      console.error("Failed to upsert subscription row:", upsertError);
      return res
        .status(500)
        .json({ error: "Could not save subscription record." });
    }

    if (!session.url) {
      return res
        .status(502)
        .json({ error: "Stripe didn't return a checkout URL." });
    }

    return res.status(200).json({ checkoutUrl: session.url });
  } catch (err) {
    console.error("create-checkout-session error:", err);
    return res.status(500).json({ error: "Unexpected server error." });
  }
}
