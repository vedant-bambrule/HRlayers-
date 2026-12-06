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
    // Signed in user — send them to their real dashboard
    // instead of the anonymous scan page.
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
      <div className="min-h-screen bg-[#F0F3EE] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#367653] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F3EE] text-[#183225]">
      <header className="border-b border-[#DFE6DD] px-4 md:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#367653]" />
          <span className="font-display font-bold">HRlayers</span>
        </Link>
        <Link
          to="/auth?mode=login"
          className="text-xs text-[#617468] hover:text-[#183225]"
        >
          Log in
        </Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
        <div>
          <h1 className="font-display font-bold text-2xl">
            AI Draft Scanner
          </h1>
          <p className="text-sm text-[#617468]">
            {limitReached
              ? "You've used your free scans — sign up for 3 more."
              : `${scansLeft} of ${ANON_SCAN_LIMIT} free scans left. No signup required yet.`}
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
          {limitReached ? (
            <Link
              to="/auth?mode=signup"
              className="bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2 w-fit"
            >
              <UserPlus className="w-4 h-4" />
              Sign up free for 3 more scans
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
                    <span className="font-semibold text-sm">{f.title}</span>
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
                      to="/auth?mode=signup"
                      className="relative flex items-center gap-1.5 text-[10px] font-bold text-[#367653] w-fit"
                    >
                      <span className="select-none blur-[3px]">
                        Suggested: "a safer rewrite for this risk"
                      </span>
                      <span className="flex items-center gap-1 bg-[#F0F3EE] border border-[#367653]/30 px-2 py-1 rounded-md whitespace-nowrap">
                        <Lock className="w-3 h-3" /> Sign up to see the fix
                      </span>
                    </Link>
                  ) : (
                    f.replacementPhrase && (
                      <p className="text-xs text-emerald-700">
                        Suggested: "{f.replacementPhrase}"
                      </p>
                    )
                  )}
                  <p className="text-xs text-[#738178]">{f.legalContext}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
