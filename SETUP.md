# Inhouse — Setup Guide (do this once, ~45–60 min total)

This repo now has: landing page (unchanged) → sign up/log in → pay via
PayPal → dashboard unlocks automatically → PayPal auto-renews monthly
or annually → webhook keeps access in sync (deactivates on failed payment
or cancellation, re-activates on renewal).

I can't create accounts or enter payment/API credentials for you — that
part has to happen in your own browser, logged into your own accounts.
Everything else (all the code) is already done. Here's exactly what to
click.

---

## 1. Supabase (auth + database) — ~10 min

1. Go to **supabase.com** → New project (free tier is fine).
2. Once it's created: **Project Settings → API**. Copy:
   - `Project URL` → this is both `SUPABASE_URL` and `VITE_SUPABASE_URL`
   - `anon public` key → this is `VITE_SUPABASE_ANON_KEY`
   - `service_role` key → this is `SUPABASE_SERVICE_ROLE_KEY` (⚠️ never put this in a `VITE_` variable or in any frontend code — it bypasses all security rules)
3. **SQL Editor → New query** → paste the entire contents of `supabase/schema.sql` from this repo → Run.
4. Optional but recommended for launch speed: **Authentication → Providers → Email** → turn OFF "Confirm email" so people can pay immediately after signing up instead of waiting on a confirmation email. You can turn this back on later once you have transactional email set up.

## 2. PayPal (payments) — ~15 min

1. Go to **developer.paypal.com → Apps & Credentials**. Requires a PayPal Business account.
2. Pick **Sandbox** to test with fake money first, or **Live** when you're ready for real payments. Create an app if you don't have one, then copy its **Client ID** and **Secret** → `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET`. Set `PAYPAL_ENV` to `live` only when using Live credentials — leave it blank/anything else for Sandbox.
3. Create one **Catalog Product** per tier ("Inhouse Starter", "Inhouse Professional") via the REST API (`POST /v1/catalogs/products`), then one **Billing Plan** per product per billing period — 4 plans total:
   | Product | Plan price | Billing |
   |---|---|---|
   | Inhouse Starter | $59.00 | Monthly |
   | Inhouse Starter | $588.00 | Yearly ($49/mo equivalent) |
   | Inhouse Professional | $189.00 | Monthly |
   | Inhouse Professional | $1788.00 | Yearly ($149/mo equivalent) |

   Copy each plan's `id` (starts with `P-...`) into the matching `PAYPAL_PLAN_*` env var.
4. Register a webhook (`POST /v1/notifications/webhooks`):
   - URL: `https://YOUR-VERCEL-DOMAIN/api/paypal-webhook`
   - Events to send: `BILLING.SUBSCRIPTION.ACTIVATED`, `PAYMENT.SALE.COMPLETED`, `PAYMENT.SALE.DENIED`, `BILLING.SUBSCRIPTION.SUSPENDED`, `BILLING.SUBSCRIPTION.CANCELLED`, `BILLING.SUBSCRIPTION.EXPIRED`
   - Copy the returned webhook `id` → `PAYPAL_WEBHOOK_ID`. Unlike Stripe, PayPal doesn't hand you a signing secret — the webhook handler verifies each delivery by calling PayPal's `verify-webhook-signature` API with this id.

## 3. AI scanning key — ~5 min

- `GEMINI_API_KEY`: **aistudio.google.com/apikey** → Create API key. (Free tier has generous limits — fine to launch on.)
- `OPENROUTER_API_KEY` (fallback if Gemini is down or rate-limited): **openrouter.ai/keys** → Create key. Optional but recommended.

## 4. Email notifications — optional, skip for today if rushed

- `RESEND_API_KEY`: **resend.com** → API Keys → Create. Free tier covers early volume.
- `RESEND_FROM_EMAIL`: use their test sender (`onboarding@resend.dev`) until you verify your own domain.
- If you leave this blank, everything still works — you just won't get renewal/payment-failed emails sent to customers automatically yet.

## 5. Put it all in Vercel

1. Push this repo to GitHub, then **Vercel → New Project → import it** (or if already deployed: your existing project → **Settings → Environment Variables**).
2. Add every variable from `.env.example` with the real values you just collected.
3. Redeploy.
4. Also create a local `.env` file (copy `.env.example` → `.env`, fill in the same values) if you want to test with `npm run dev` before pushing.

---

## The actual flow once this is wired up

```
Visitor lands on "/" → clicks "Get Started" on a plan
        → redirected to /auth (sign up or log in)
        → redirected to /checkout (confirms plan + price)
        → clicks "Pay with PayPal" → redirected to PayPal's hosted approval page
        → approves → PayPal charges the card/balance and calls our webhook
        → webhook marks their subscription "active" in Supabase
        → they land on /dashboard → scanner is unlocked, no manual step from you
        → next month, PayPal auto-charges again → webhook keeps it active
        → if a renewal fails, webhook marks it "past_due" → dashboard shows
          "update payment method" instead of the tool, and (if Resend is
          configured) they get an email saying so
```

No ZIP files to send, no manual "here's your login" emails, no spreadsheet
tracking who paid — Supabase + the webhook is the single source of truth.

## Known v1 shortcuts (fine for launch day, revisit once you have customers)

- **Seat-based pricing isn't wired up yet.** Plans currently bill one flat price per account rather than "$X / user" — the landing page still says "/ user / month" for marketing, but checkout charges the base price regardless of team size. Fine for solo HR managers; for a multi-seat Team account you'd currently need a manual chat + a new PayPal plan until seat metering is built.
- **Enterprise tier stays "Contact Sales"** (the lead-capture form already on the landing page) — no self-serve checkout for that tier, which matches how enterprise deals usually close anyway.
