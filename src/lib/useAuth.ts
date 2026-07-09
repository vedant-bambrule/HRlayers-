import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

export interface SubscriptionRow {
  plan: "free" | "starter" | "professional";
  billing_period: "monthly" | "annually";
  status: "pending" | "active" | "past_due" | "cancelled";
  current_period_end: string | null;
  scans_used: number;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionRow | null>(
    null
  );
  const [loadingSubscription, setLoadingSubscription] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchSubscription = useCallback((userId: string) => {
    setLoadingSubscription(true);
    return supabase
      .from("subscriptions")
      .select("plan, billing_period, status, current_period_end, scans_used")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load subscription:", error.message);
        }
        setSubscription((data as SubscriptionRow) ?? null);
        setLoadingSubscription(false);
      });
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setSubscription(null);
      return;
    }

    let cancelled = false;
    setLoadingSubscription(true);

    supabase
      .from("subscriptions")
      .select("plan, billing_period, status, current_period_end, scans_used")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error("Failed to load subscription:", error.message);
        }
        setSubscription((data as SubscriptionRow) ?? null);
        setLoadingSubscription(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  return {
    session,
    user: session?.user ?? null,
    loadingSession,
    subscription,
    loadingSubscription,
    isActive: subscription?.status === "active",
    signOut: () => supabase.auth.signOut(),
    refreshSubscription: () =>
      session?.user ? fetchSubscription(session.user.id) : Promise.resolve(),
  };
}
