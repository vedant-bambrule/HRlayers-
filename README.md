# HRlayers

AI-assisted first-pass review for pasted HR document drafts. HRlayers can flag wording for a person to review and suggest alternatives. It is not legal advice, does not determine legal compliance, and must not make employment decisions.

## Local setup

**Requirements:** Node.js 22.12 or newer and npm.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set the required Supabase, AI provider, and (for paid plans) PayPal values.
3. Apply `supabase/schema.sql` to your Supabase project.
4. Run `npm run dev`. The local Express/Vite server exposes the same `/api/*` handlers used by Vercel.

The app can render without credentials, but signup, scans, and checkout need their corresponding services configured. See [SETUP.md](./SETUP.md) for provider setup and deployment.

## Product scope

- The scanner accepts pasted text, not file uploads.
- Submitted text is sent to the configured AI provider. Remove employee names and confidential details before scanning.
- Anonymous visitors get up to three scans per IP address. A free account gets three more. Starter has five scans per billing cycle; Professional is unlimited.
- Paid plans use PayPal subscriptions. Billing, authentication, and scans depend on valid service credentials.
- AI output can be wrong or incomplete. A qualified person remains responsible for the document and any employment decision.
