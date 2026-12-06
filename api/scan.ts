import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface Finding {
  id: string;
  title: string;
  severity: "critical" | "advisory";
  originalPhrase: string;
  replacementPhrase: string;
  legalContext: string;
  locked?: boolean;
}

const ANON_SCAN_LIMIT = 3;
const FREE_SCAN_LIMIT = 3;
const STARTER_SCAN_LIMIT = 5;

// Vercel puts the real client IP first in x-forwarded-for (it appends
// proxy hops after it). This is a best-effort key for anonymous rate
// limiting, not an identity check — shared IPs (offices, NAT) share a
// bucket, which is an acceptable tradeoff for a free-trial limit.
function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (value) return value.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

const SYSTEM_PROMPT = `You are an AI-assisted writing reviewer for HR document drafts. You are not a lawyer and cannot determine legal compliance.

Flag wording that may deserve a qualified person's attention. Do not decide employment outcomes, label text a proven violation, predict a lawsuit, or claim a document is legally safe. Do not infer a jurisdiction, protected activity, policy, or facts that the text does not provide. Do not invent dates, names, metrics, or procedures in a rewrite. If context is missing, say what should be verified by a human. Only name a law when you are reasonably confident; frame it as a possible issue to check, not a conclusion.

Respond with ONLY a JSON array (no markdown fences, no prose before or after) of objects
shaped exactly like this:
[
  {
    "id": "short-kebab-case-id",
    "title": "Short label for the wording to review",
    "severity": "critical" | "advisory",
    "originalPhrase": "the exact phrase copied from the document",
    "replacementPhrase": "a clearer alternative that preserves only supplied facts, or an empty string",
    "legalContext": "one sentence describing a possible concern and what a human should verify"
  }
]
If there is no wording that merits attention, respond with an empty array: []`;

async function scanWithGemini(text: string): Promise<Finding[] | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\nDocument:\n"""${text}"""` }] },
          ],
          generationConfig: { temperature: 0.2 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return parseFindings(raw);
  } catch (err) {
    console.error("Gemini scan failed:", err);
    return null;
  }
}

async function scanWithOpenRouter(text: string): Promise<Finding[] | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        temperature: 0.2,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Document:\n"""${text}"""` },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) return null;
    return parseFindings(raw);
  } catch (err) {
    console.error("OpenRouter scan failed:", err);
    return null;
  }
}

function parseFindings(raw: string): Finding[] {
  // Models sometimes wrap JSON in ```json fences despite instructions — strip them.
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error("Model did not return an array.");

  return parsed.slice(0, 20).map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error("Model returned an invalid finding.");
    }

    const finding = item as Partial<Finding>;
    if (
      typeof finding.originalPhrase !== "string" ||
      !finding.originalPhrase.trim() ||
      typeof finding.title !== "string" ||
      typeof finding.legalContext !== "string"
    ) {
      throw new Error("Model returned an incomplete finding.");
    }

    return {
      id: typeof finding.id === "string" ? finding.id.slice(0, 80) : "finding-" + (index + 1),
      title: finding.title.slice(0, 160),
      severity: finding.severity === "critical" ? "critical" as const : "advisory" as const,
      originalPhrase: finding.originalPhrase.slice(0, 2000),
      replacementPhrase: typeof finding.replacementPhrase === "string" ? finding.replacementPhrase.slice(0, 2000) : "",
      legalContext: finding.legalContext.slice(0, 1000),
    };
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text } = req.body as { text?: string };
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "No document text provided." });
    }
    if (text.length > 20000) {
      return res
        .status(400)
        .json({ error: "Document is too long — keep it under ~20,000 characters." });
    }

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : null;

    // No token means an anonymous visitor trying the product before
    // signing up at all — rate-limited by IP instead of by account.
    if (!token) {
      return handleAnonymousScan(req, res, text);
    }

    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }

    const { data: subscription, error: subError } = await supabaseAdmin
      .from("subscriptions")
      .select("plan, status, scans_used")
      .eq("user_id", user.id)
      .maybeSingle();

    if (subError || !subscription || subscription.status !== "active") {
      return res
        .status(403)
        .json({ error: "No active subscription. Pick a plan to keep scanning." });
    }

    if (subscription.plan === "free" && subscription.scans_used >= FREE_SCAN_LIMIT) {
      return res.status(403).json({
        error: `You've used all ${FREE_SCAN_LIMIT} free scans. Pick a plan to keep scanning.`,
      });
    }

    if (subscription.plan === "starter" && subscription.scans_used >= STARTER_SCAN_LIMIT) {
      return res.status(403).json({
        error:
          "You've used all 5 scans on the Starter plan this billing cycle. Upgrade to Professional for unlimited scans.",
      });
    }

    const findings = await runScan(text);
    if (findings === null) {
      return res.status(502).json({
        error:
          "The scan couldn't reach either AI provider. Set GEMINI_API_KEY and/or OPENROUTER_API_KEY on the server.",
      });
    }

    const scansUsed = subscription.scans_used + 1;
    await supabaseAdmin
      .from("subscriptions")
      .update({ scans_used: scansUsed })
      .eq("user_id", user.id);

    // Free tier sees that a risk was found and why, but the actual fix
    // (the paid payoff) is stripped server-side rather than just hidden
    // in the UI, so it can't be read out of the network response.
    const isFree = subscription.plan === "free";
    const responseFindings: Finding[] = findings.map((f) =>
      isFree ? { ...f, replacementPhrase: "", locked: true } : { ...f, locked: false }
    );

    return res.status(200).json({ findings: responseFindings, scansUsed });
  } catch (err) {
    console.error("scan error:", err);
    return res.status(500).json({ error: "Unexpected server error." });
  }
}

async function runScan(text: string): Promise<Finding[] | null> {
  const fromGemini = await scanWithGemini(text);
  if (fromGemini !== null) return fromGemini;
  return scanWithOpenRouter(text);
}

async function handleAnonymousScan(
  req: VercelRequest,
  res: VercelResponse,
  text: string
) {
  const ip = getClientIp(req);

  const { data: usage } = await supabaseAdmin
    .from("anon_scan_usage")
    .select("scans_used")
    .eq("ip_address", ip)
    .maybeSingle();

  const scansUsedSoFar = usage?.scans_used ?? 0;
  if (scansUsedSoFar >= ANON_SCAN_LIMIT) {
    return res.status(403).json({
      error: `You've used your ${ANON_SCAN_LIMIT} free scans. Sign up free for ${FREE_SCAN_LIMIT} more.`,
      requiresSignup: true,
    });
  }

  const findings = await runScan(text);
  if (findings === null) {
    return res.status(502).json({
      error:
        "The scan couldn't reach either AI provider. Set GEMINI_API_KEY and/or OPENROUTER_API_KEY on the server.",
    });
  }

  const scansUsed = scansUsedSoFar + 1;
  await supabaseAdmin
    .from("anon_scan_usage")
    .upsert({ ip_address: ip, scans_used: scansUsed }, { onConflict: "ip_address" });

  // Same server-side redaction as the signed-in free tier: the fix
  // itself is the paid payoff, so it never leaves the server.
  const responseFindings: Finding[] = findings.map((f) => ({
    ...f,
    replacementPhrase: "",
    locked: true,
  }));

  return res.status(200).json({ findings: responseFindings, scansUsed });
}
