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
    <div className="min-h-screen bg-[#F0F3EE] text-[#183225] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        <Link to="/" className="flex items-center gap-2 justify-center">
          <Shield className="w-6 h-6 text-[#367653]" />
          <span className="font-display font-bold text-lg">HRlayers</span>
        </Link>

        {checkEmail ? (
          <div className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-2xl p-6 text-center space-y-2">
            <p className="font-semibold">Check your inbox</p>
            <p className="text-sm text-[#617468]">
              We sent a confirmation link to <strong>{email}</strong>. Click
              it, then come back and log in.
            </p>
            <Link
              to={`/auth?mode=login${plan ? `&plan=${plan}` : ""}${
                period ? `&period=${period}` : ""
              }`}
              className="inline-block text-[#367653] text-sm font-semibold pt-2"
            >
              Back to login
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-2xl p-6 space-y-4"
          >
            <h1 className="font-display font-bold text-xl text-center">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            {plan && (
              <p className="text-center text-xs text-[#617468]">
                Continuing to checkout for the{" "}
                <span className="text-[#367653] font-semibold capitalize">
                  {plan}
                </span>{" "}
                plan
              </p>
            )}

            <div className="space-y-1">
              <label className="text-xs text-[#617468] font-medium">
                Work email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F0F3EE] border border-[#D5E0D4] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#367653]"
                placeholder="you@company.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#617468] font-medium">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F0F3EE] border border-[#D5E0D4] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#367653]"
                placeholder="At least 6 characters"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[#367653] hover:bg-[#2B6244] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "signup" ? "Create account" : "Log in"}
            </button>

            <p className="text-center text-xs text-[#738178]">
              {mode === "signup" ? (
                <>
                  Already have an account?{" "}
                  <Link
                    to={`/auth?mode=login${plan ? `&plan=${plan}` : ""}${
                      period ? `&period=${period}` : ""
                    }`}
                    className="text-[#367653] font-semibold"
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
                    className="text-[#367653] font-semibold"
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
