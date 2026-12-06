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

      const res = await fetch("/api/create-paypal-subscription", {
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

      // PayPal's approval page is hosted — just send them there. The
      // webhook confirms the subscription asynchronously; that's the
      // source of truth for activation, not anything on this page.
      window.location.href = body.approveUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  if (loadingSession || !user) {
    return (
      <div className="min-h-screen bg-[#F0F3EE] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#367653] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F3EE] text-[#183225] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <Link to="/" className="flex items-center gap-2 justify-center">
          <Shield className="w-6 h-6 text-[#367653]" />
          <span className="font-display font-bold text-lg">HRlayers</span>
        </Link>

        <div className="bg-[#FFFFFF] border border-[#DFE6DD] rounded-2xl p-6 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#367653] font-mono font-bold">
              Confirm your plan
            </p>
            <h1 className="font-display font-bold text-2xl mt-1">
              {plan.name}
            </h1>
            <p className="text-sm text-[#617468]">{plan.tagline}</p>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-display font-bold">${price}</span>
            <span className="text-xs text-[#738178]">
              / month, billed {period}
            </span>
          </div>

          <div className="space-y-2 text-xs text-[#455A4B] border-t border-[#DFE6DD] pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
              <span>
                {plan.scansPerMonth === "unlimited"
                  ? "Unlimited compliance scans"
                  : `${plan.scansPerMonth} compliance scans per month`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
              <span>Renews through PayPal. Manage or cancel it in your PayPal account.</span>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handlePay}
            disabled={busy}
            className="w-full bg-[#367653] hover:bg-[#2B6244] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Pay with PayPal
          </button>

          <p className="text-center text-[10px] text-[#849188]">
            Signed in as {user.email}
          </p>
        </div>
      </div>
    </div>
  );
}
