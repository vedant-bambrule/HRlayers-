import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, Shield } from "lucide-react";
import { useAuth } from "../lib/useAuth";
import { PLANS, planFromQuery, periodFromQuery } from "../lib/plans";
import { supabase } from "../lib/supabaseClient";

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loadingSession } = useAuth();

  const planId = planFromQuery(searchParams.get("plan"));
  const period = periodFromQuery(searchParams.get("period"));
  const plan = PLANS[planId];
  const price = period === "annually" ? plan.priceAnnually : plan.priceMonthly;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loadingSession && !user) {
      navigate(
        `/auth?mode=signup&plan=${planId}&period=${period}`,
        { replace: true }
      );
    }
  }, [loadingSession, user, planId, period, navigate]);

  const handlePay = async () => {
    setError(null);
    setBusy(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Please log in again.");

      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          plan: planId,
          billingPeriod: period,
          origin: window.location.origin,
        }),
      });

      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not start checkout.");

      // Stripe Checkout is a hosted page — just send them there. Stripe
      // confirms the charge to our webhook asynchronously; that's the
      // source of truth for activation, not anything on this page.
      window.location.href = body.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  if (loadingSession || !user) {
    return (
      <div className="min-h-screen bg-[#0c0c0c] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#C5A880] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-stone-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <Link to="/" className="flex items-center gap-2 justify-center">
          <Shield className="w-6 h-6 text-[#C5A880]" />
          <span className="font-display font-bold text-lg">Inhouse</span>
        </Link>

        <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C5A880] font-mono font-bold">
              Confirm your plan
            </p>
            <h1 className="font-display font-bold text-2xl mt-1">
              {plan.name}
            </h1>
            <p className="text-sm text-stone-400">{plan.tagline}</p>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-display font-bold">${price}</span>
            <span className="text-xs text-stone-500">
              / month, billed {period}
            </span>
          </div>

          <div className="space-y-2 text-xs text-stone-300 border-t border-white/5 pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
              <span>
                {plan.scansPerMonth === "unlimited"
                  ? "Unlimited compliance scans"
                  : `${plan.scansPerMonth} compliance scans per month`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
              <span>Auto-renews {period} via Stripe — cancel anytime</span>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handlePay}
            disabled={busy}
            className="w-full bg-[#C5A880] hover:bg-[#b4966e] disabled:opacity-60 text-black font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Pay with Stripe
          </button>

          <p className="text-center text-[10px] text-stone-600">
            Signed in as {user.email}
          </p>
        </div>
      </div>
    </div>
  );
}
