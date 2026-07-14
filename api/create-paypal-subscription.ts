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

const PLAN_ENV_MAP: Record<string, Record<string, string | undefined>> = {
  starter: {
    monthly: process.env.PAYPAL_PLAN_STARTER_MONTHLY,
    annually: process.env.PAYPAL_PLAN_STARTER_ANNUAL,
  },
  professional: {
    monthly: process.env.PAYPAL_PLAN_PRO_MONTHLY,
    annually: process.env.PAYPAL_PLAN_PRO_ANNUAL,
  },
};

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

    const planId = PLAN_ENV_MAP[plan][period];
    if (!planId) {
      return res.status(500).json({
        error: `PayPal plan id not configured for ${plan}/${period}. Set the matching env var.`,
      });
    }
    if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
      return res
        .status(500)
        .json({ error: "PayPal credentials are not configured on the server." });
    }

    const baseUrl =
      origin || `https://${req.headers.host}` || "http://localhost:3000";

    const accessToken = await getAccessToken();

    const subRes = await fetch(`${PAYPAL_API_BASE}/v1/billing/subscriptions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: planId,
        custom_id: user.id,
        subscriber: user.email ? { email_address: user.email } : undefined,
        application_context: {
          brand_name: "Inhouse",
          user_action: "SUBSCRIBE_NOW",
          return_url: `${baseUrl}/dashboard?justPaid=1`,
          cancel_url: `${baseUrl}/checkout?plan=${plan}&period=${period}`,
        },
      }),
    });

    const subscription = await subRes.json();
    if (!subRes.ok) {
      console.error("PayPal subscription creation failed:", subscription);
      return res
        .status(502)
        .json({ error: "PayPal didn't accept the subscription request." });
    }

    const approveUrl = (subscription.links as { rel: string; href: string }[])?.find(
      (l) => l.rel === "approve"
    )?.href;
    if (!approveUrl) {
      return res
        .status(502)
        .json({ error: "PayPal didn't return an approval URL." });
    }

    // Upsert a pending row now; the webhook flips it to "active" once the
    // buyer approves the subscription on PayPal's hosted page.
    const { error: upsertError } = await supabaseAdmin
      .from("subscriptions")
      .upsert(
        {
          user_id: user.id,
          email: user.email,
          plan,
          billing_period: period,
          status: "pending",
          paypal_subscription_id: subscription.id,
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

    return res.status(200).json({ approveUrl });
  } catch (err) {
    console.error("create-paypal-subscription error:", err);
    return res.status(500).json({ error: "Unexpected server error." });
  }
}
