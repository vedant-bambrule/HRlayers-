export type PlanId = "free" | "starter" | "professional";
export type BillingPeriod = "monthly" | "annually";

export interface PlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  priceMonthly: number;
  priceAnnually: number;
  scansPerMonth: number | "unlimited";
}

export const FREE_SCAN_LIMIT = 3;
export const STARTER_SCAN_LIMIT = 5;

// NOTE (v1 simplification): the landing page markets these as
// "/ user / month". For the very first launch we bill a flat monthly
// price per account rather than metering seats — that needs a quantity
// field wired through PayPal + a seat counter in the dashboard, which
// is a fast v1.1 add-on once you have paying customers. Flag this to
// customers if they ask about multi-seat billing.
export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Try it before you buy it",
    priceMonthly: 0,
    priceAnnually: 0,
    scansPerMonth: FREE_SCAN_LIMIT,
  },
  starter: {
    id: "starter",
    name: "Starter",
    tagline: "Best for HR teams of one & startups",
    priceMonthly: 59,
    priceAnnually: 49,
    scansPerMonth: 5,
  },
  professional: {
    id: "professional",
    name: "Professional",
    tagline: "Best for mid-market HR teams",
    priceMonthly: 189,
    priceAnnually: 149,
    scansPerMonth: "unlimited",
  },
};

export function planFromQuery(value: string | null): PlanId {
  return value === "professional" ? "professional" : "starter";
}

export function periodFromQuery(value: string | null): BillingPeriod {
  return value === "annually" ? "annually" : "monthly";
}
