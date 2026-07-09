import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Shield, Loader2 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") === "login" ? "login" : "signup";
  const plan = searchParams.get("plan");
  const period = searchParams.get("period");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  const continueTo = () => {
    if (!plan) {
      // No plan selected means they came from a "try it free" CTA — their
      // account already has 3 free scans from signup, so send them
      // straight to the scanner instead of the checkout/pricing flow.
      navigate("/dashboard");
      return;
    }
    const params = new URLSearchParams();
    params.set("plan", plan);
    if (period) params.set("period", period);
    navigate(`/checkout?${params.toString()}`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError(
        "Auth isn't configured yet — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see SETUP.md)."
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
          continueTo();
        } else {
          // Email confirmation is required — Supabase project setting.
          setCheckEmail(true);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        continueTo();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-stone-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        <Link to="/" className="flex items-center gap-2 justify-center">
          <Shield className="w-6 h-6 text-[#C5A880]" />
          <span className="font-display font-bold text-lg">Inhouse</span>
        </Link>

        {checkEmail ? (
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 text-center space-y-2">
            <p className="font-semibold">Check your inbox</p>
            <p className="text-sm text-stone-400">
              We sent a confirmation link to <strong>{email}</strong>. Click
              it, then come back and log in.
            </p>
            <Link
              to={`/auth?mode=login${plan ? `&plan=${plan}` : ""}${
                period ? `&period=${period}` : ""
              }`}
              className="inline-block text-[#C5A880] text-sm font-semibold pt-2"
            >
              Back to login
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#121212] border border-white/5 rounded-2xl p-6 space-y-4"
          >
            <h1 className="font-display font-bold text-xl text-center">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            {plan && (
              <p className="text-center text-xs text-stone-400">
                Continuing to checkout for the{" "}
                <span className="text-[#C5A880] font-semibold capitalize">
                  {plan}
                </span>{" "}
                plan
              </p>
            )}

            <div className="space-y-1">
              <label className="text-xs text-stone-400 font-medium">
                Work email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0c0c0c] border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A880]"
                placeholder="you@company.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-stone-400 font-medium">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0c0c0c] border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A880]"
                placeholder="At least 6 characters"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[#C5A880] hover:bg-[#b4966e] disabled:opacity-60 text-black font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "signup" ? "Create account" : "Log in"}
            </button>

            <p className="text-center text-xs text-stone-500">
              {mode === "signup" ? (
                <>
                  Already have an account?{" "}
                  <Link
                    to={`/auth?mode=login${plan ? `&plan=${plan}` : ""}${
                      period ? `&period=${period}` : ""
                    }`}
                    className="text-[#C5A880] font-semibold"
                  >
                    Log in
                  </Link>
                </>
              ) : (
                <>
                  Need an account?{" "}
                  <Link
                    to={`/auth?mode=signup${plan ? `&plan=${plan}` : ""}${
                      period ? `&period=${period}` : ""
                    }`}
                    className="text-[#C5A880] font-semibold"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
