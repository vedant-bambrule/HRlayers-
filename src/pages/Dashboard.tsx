import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Loader2,
  LogOut,
  Search,
  Shield,
} from "lucide-react";
import { useAuth } from "../lib/useAuth";
import { supabase } from "../lib/supabaseClient";
import { FREE_SCAN_LIMIT } from "../lib/plans";

interface Finding {
  id: string;
  title: string;
  severity: "critical" | "advisory";
  originalPhrase: string;
  replacementPhrase: string;
  legalContext: string;
  locked?: boolean;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const justPaid = searchParams.get("justPaid") === "1";
  const {
    user,
    loadingSession,
    subscription,
    loadingSubscription,
    isActive,
    signOut,
    refreshSubscription,
  } = useAuth();

  const [text, setText] = useState("");
  const [scanning, setScanning] = useState(false);
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isFree = subscription?.plan === "free";
  const freeScansLeft = isFree
    ? Math.max(0, FREE_SCAN_LIMIT - (subscription?.scans_used ?? 0))
    : null;
  const freeLimitReached = isFree && freeScansLeft === 0;

  const handleScan = async () => {
    setError(null);
    setScanning(true);
    setFindings(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Your session expired — log in again.");

      const res = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ text }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Scan failed.");
      setFindings(body.findings);
      refreshSubscription();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setScanning(false);
    }
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#0c0c0c] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#C5A880] animate-spin" />
      </div>
    );
  }

  if (!user) {
    navigate("/auth?mode=login", { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-stone-100">
      <header className="border-b border-white/5 px-4 md:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#C5A880]" />
          <span className="font-display font-bold">Inhouse</span>
        </Link>
        <button
          onClick={() => signOut().then(() => navigate("/"))}
          className="text-xs text-stone-400 hover:text-stone-100 flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" /> Log out
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
        {justPaid && (
          <div className="bg-[#C5A880]/10 border border-[#C5A880]/30 rounded-xl px-4 py-3 text-sm text-[#C5A880] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Payment received — Stripe is confirming it. This unlocks
            automatically within a minute; refresh if it's still locked.
          </div>
        )}

        {loadingSubscription ? (
          <Loader2 className="w-5 h-5 text-[#C5A880] animate-spin" />
        ) : !isActive ? (
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-8 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-[#C5A880] mx-auto" />
            <h1 className="font-display font-bold text-xl">
              {subscription?.status === "past_due"
                ? "Your last payment didn't go through"
                : "No active plan yet"}
            </h1>
            <p className="text-sm text-stone-400 max-w-sm mx-auto">
              {subscription?.status === "past_due"
                ? "Update your payment method to keep scanning documents."
                : "Pick a plan to unlock the compliance scanner."}
            </p>
            <Link
              to="/checkout"
              className="inline-block bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs px-5 py-3 rounded-xl transition-all"
            >
              View plans
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="font-display font-bold text-2xl">
                Compliance Scanner
              </h1>
              <p className="text-sm text-stone-400">
                {subscription?.plan === "professional"
                  ? "Unlimited scans on your Professional plan."
                  : subscription?.plan === "starter"
                  ? "5 scans / month on your Starter plan."
                  : freeLimitReached
                  ? "You've used all your free scans."
                  : `${freeScansLeft} of ${FREE_SCAN_LIMIT} free scans left.`}
              </p>
            </div>

            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 space-y-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={10}
                placeholder="Paste a termination letter, PIP, performance review, or disciplinary email here…"
                className="w-full bg-[#0c0c0c] border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A880] resize-none"
              />
              {freeLimitReached ? (
                <Link
                  to="/checkout"
                  className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2 w-fit"
                >
                  <Lock className="w-4 h-4" />
                  Upgrade to keep scanning
                </Link>
              ) : (
                <button
                  onClick={handleScan}
                  disabled={scanning || !text.trim()}
                  className="bg-[#C5A880] hover:bg-[#b4966e] disabled:opacity-50 text-black font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2"
                >
                  {scanning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {scanning ? "Scanning…" : "Scan document"}
                </button>
              )}
              {error && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            {findings && (
              <div className="space-y-3">
                {findings.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                    <CheckCircle2 className="w-4 h-4" />
                    No risky language found.
                  </div>
                ) : (
                  findings.map((f) => (
                    <div
                      key={f.id}
                      className="bg-[#121212] border border-white/5 rounded-xl p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">
                          {f.title}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                            f.severity === "critical"
                              ? "bg-red-500/15 text-red-400 border border-red-500/30"
                              : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {f.severity}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 italic">
                        "{f.originalPhrase}"
                      </p>
                      {f.locked ? (
                        <Link
                          to="/checkout"
                          className="relative flex items-center gap-1.5 text-[10px] font-bold text-[#C5A880] w-fit"
                        >
                          <span className="select-none blur-[3px]">
                            Suggested: "a safer rewrite for this risk"
                          </span>
                          <span className="flex items-center gap-1 bg-[#0c0c0c] border border-[#C5A880]/30 px-2 py-1 rounded-md whitespace-nowrap">
                            <Lock className="w-3 h-3" /> Upgrade to see the fix
                          </span>
                        </Link>
                      ) : (
                        f.replacementPhrase && (
                          <p className="text-xs text-emerald-400">
                            Suggested: "{f.replacementPhrase}"
                          </p>
                        )
                      )}
                      <p className="text-xs text-stone-500">
                        {f.legalContext}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
