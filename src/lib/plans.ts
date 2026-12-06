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

// Pricing is flat per account; there is no seat metering in this version.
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
    priceMonthly: 19,
    priceAnnually: 15.83,
    scansPerMonth: 5,
  },
  professional: {
    id: "professional",
    name: "Professional",
    tagline: "Best for mid-market HR teams",
    priceMonthly: 69,
    priceAnnually: 57.5,
    scansPerMonth: "unlimited",
  },
};

export function planFromQuery(value: string | null): PlanId {
  return value === "professional" ? "professional" : "starter";
}

export function periodFromQuery(value: string | null): BillingPeriod {
  return value === "annually" ? "annually" : "monthly";
}
