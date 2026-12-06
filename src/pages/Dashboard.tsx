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
      <div className="min-h-screen bg-[#F0F3EE] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#367653] animate-spin" />
      </div>
    );
  }

  if (!user) {
    navigate("/auth?mode=login", { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F0F3EE] text-[#183225]">
      <header className="border-b border-[#DFE6DD] px-4 md:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#367653]" />
          <span className="font-display font-bold">HRlayers</span>
        </Link>
        <button
          onClick={() => signOut().then(() => navigate("/"))}
          className="text-xs text-[#617468] hover:text-[#183225] flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" /> Log out
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
        {justPaid && (
          <div className="bg-[#367653]/10 border border-[#367653]/30 rounded-xl px-4 py-3 text-sm text-[#367653] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Payment received — PayPal is confirming it. This unlocks
            automatically within a minute; refresh if it's still locked.
          </div>
        )}

        {loadingSubscription ? (
          <Loader2 className="w-5 h-5 text-[#367653] animate-spin" />
        ) : !isActive ? (
          <div className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-2xl p-8 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-[#367653] mx-auto" />
            <h1 className="font-display font-bold text-xl">
              {subscription?.status === "past_due"
                ? "Your last payment didn't go through"
                : "No active plan yet"}
            </h1>
            <p className="text-sm text-[#617468] max-w-sm mx-auto">
              {subscription?.status === "past_due"
                ? "Update your payment method to keep scanning documents."
                : "Pick a plan to unlock the compliance scanner."}
            </p>
            <Link
              to="/checkout"
              className="inline-block bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs px-5 py-3 rounded-xl transition-all"
            >
              View plans
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="font-display font-bold text-2xl">
                AI Draft Scanner
              </h1>
              <p className="text-sm text-[#617468]">
                {subscription?.plan === "professional"
                  ? "Unlimited scans on your Professional plan."
                  : subscription?.plan === "starter"
                  ? "5 scans / month on your Starter plan."
                  : freeLimitReached
                  ? "You've used all your free scans."
                  : `${freeScansLeft} of ${FREE_SCAN_LIMIT} free scans left.`}
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-2xl p-6 space-y-4">
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Submitted text is sent to the configured AI provider for analysis. Remove employee names and confidential details first.
              </p>
              <textarea
                value={text}
                maxLength={20000}
                onChange={(e) => setText(e.target.value)}
                rows={10}
                placeholder="Paste a termination letter, PIP, performance review, or disciplinary email here…"
                className="w-full bg-[#F0F3EE] border border-[#D5E0D4] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#367653] resize-none"
              />
              {freeLimitReached ? (
                <Link
                  to="/checkout"
                  className="bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2 w-fit"
                >
                  <Lock className="w-4 h-4" />
                  Upgrade to keep scanning
                </Link>
              ) : (
                <button
                  onClick={handleScan}
                  disabled={scanning || !text.trim()}
                  className="bg-[#367653] hover:bg-[#2B6244] disabled:opacity-50 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2"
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
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            {findings && (
              <div className="space-y-3">
                {findings.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                    <CheckCircle2 className="w-4 h-4" />
                    No risky language found.
                  </div>
                ) : (
                  findings.map((f) => (
                    <div
                      key={f.id}
                      className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-xl p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">
                          {f.title}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                            f.severity === "critical"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {f.severity}
                        </span>
                      </div>
                      <p className="text-xs text-[#617468] italic">
                        "{f.originalPhrase}"
                      </p>
                      {f.locked ? (
                        <Link
                          to="/checkout"
                          className="relative flex items-center gap-1.5 text-[10px] font-bold text-[#367653] w-fit"
                        >
                          <span className="select-none blur-[3px]">
                            Suggested: "a safer rewrite for this risk"
                          </span>
                          <span className="flex items-center gap-1 bg-[#F0F3EE] border border-[#367653]/30 px-2 py-1 rounded-md whitespace-nowrap">
                            <Lock className="w-3 h-3" /> Upgrade to see the fix
                          </span>
                        </Link>
                      ) : (
                        f.replacementPhrase && (
                          <p className="text-xs text-emerald-700">
                            Suggested: "{f.replacementPhrase}"
                          </p>
                        )
                      )}
                      <p className="text-xs text-[#738178]">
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
