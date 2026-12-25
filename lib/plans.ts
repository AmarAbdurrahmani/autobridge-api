/** Prices and limits. The page, the checkout and the API all read from here. */
export const currencies = {
  EUR: { label: "EUR €", sign: "€", prices: { free: 0, pro: 149, business: 449, enterprise: 999 } },
  CHF: { label: "CHF", sign: "CHF ", prices: { free: 0, pro: 139, business: 419, enterprise: 939 } },
  USD: { label: "USD $", sign: "$", prices: { free: 0, pro: 169, business: 519, enterprise: 1149 } },
};
export type Currency = keyof typeof currencies;
export type PlanId = "free" | "pro" | "business" | "enterprise";
export type PaidPlan = Exclude<PlanId, "free">;
export const planIds: PlanId[] = ["free", "pro", "business", "enterprise"];
export const isPaidPlan = (v: unknown): v is PaidPlan => v === "pro" || v === "business" || v === "enterprise";

/** Requests per day. Enterprise has no daily limit, only 600 a minute. */
export const dailyLimit: Record<PlanId, number | null> = { free: 100, pro: 5_000, business: 25_000, enterprise: null };
export type Billing = "monthly" | "yearly";
export const billings: Billing[] = ["monthly", "yearly"];
export const isBilling = (v: unknown): v is Billing => v === "monthly" || v === "yearly";
/** A year costs six months. */
export const YEARLY_MONTHS = 6;
/** What one payment costs. */
export const amountDue = (currency: Currency, plan: PlanId, billing: Billing) => currencies[currency].prices[plan] * (billing === "yearly" ? YEARLY_MONTHS : 1);
/** How many days a paid key works from the payment. */
export const paidDays: Record<Billing, number> = { monthly: 31, yearly: 366 };
