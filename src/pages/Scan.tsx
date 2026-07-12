import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Lock,
  Loader2,
  Search,
  Shield,
  UserPlus,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";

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

export default function Scan() {
  const navigate = useNavigate();
  const [checkingSession, setCheckingSession] = useState(true);

  const [text, setText] = useState("");
  const [scanning, setScanning] = useState(false);
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scansUsed, setScansUsed] = useState(0);
  const [limitReached, setLimitReached] = useState(false);

  useEffect(() => {
    // Already have an account — send them to their real dashboard
    // instead of the anonymous trial experience.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        navigate("/dashboard", { replace: true });
        return;
      }
      setCheckingSession(false);
    });
  }, [navigate]);

  const scansLeft = Math.max(0, ANON_SCAN_LIMIT - scansUsed);

  const handleScan = async () => {
    setError(null);
    setScanning(true);
    setFindings(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.requiresSignup) setLimitReached(true);
        throw new Error(body.error || "Scan failed.");
      }
      setFindings(body.findings);
      setScansUsed(body.scansUsed ?? scansUsed + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setScanning(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#0c0c0c] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#C5A880] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-stone-100">
      <header className="border-b border-white/5 px-4 md:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#C5A880]" />
          <span className="font-display font-bold">Inhouse</span>
        </Link>
        <Link
          to="/auth?mode=login"
          className="text-xs text-stone-400 hover:text-stone-100"
        >
          Log in
        </Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
        <div>
          <h1 className="font-display font-bold text-2xl">
            Compliance Scanner
          </h1>
          <p className="text-sm text-stone-400">
            {limitReached
              ? "You've used your free scans — sign up for 3 more."
              : `${scansLeft} of ${ANON_SCAN_LIMIT} free scans left. No signup required yet.`}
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
          {limitReached ? (
            <Link
              to="/auth?mode=signup"
              className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2 w-fit"
            >
              <UserPlus className="w-4 h-4" />
              Sign up free for 3 more scans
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
                    <span className="font-semibold text-sm">{f.title}</span>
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
                      to="/auth?mode=signup"
                      className="relative flex items-center gap-1.5 text-[10px] font-bold text-[#C5A880] w-fit"
                    >
                      <span className="select-none blur-[3px]">
                        Suggested: "a safer rewrite for this risk"
                      </span>
                      <span className="flex items-center gap-1 bg-[#0c0c0c] border border-[#C5A880]/30 px-2 py-1 rounded-md whitespace-nowrap">
                        <Lock className="w-3 h-3" /> Sign up to see the fix
                      </span>
                    </Link>
                  ) : (
                    f.replacementPhrase && (
                      <p className="text-xs text-emerald-400">
                        Suggested: "{f.replacementPhrase}"
                      </p>
                    )
                  )}
                  <p className="text-xs text-stone-500">{f.legalContext}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
