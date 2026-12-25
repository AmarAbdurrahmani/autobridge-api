import { createPaidKey, hasSecret } from "../keys";
import { billings, isPaidPlan, planIds, type Billing, type PaidPlan } from "../plans";

/*
 * Card payments. Set the variables of ONE provider:
 *   Creem:  CREEM_API_KEY and CREEM_PRODUCT_<PLAN>_<BILLING>
 *   Paddle: PADDLE_API_KEY, NEXT_PUBLIC_PADDLE_CLIENT_TOKEN and NEXT_PUBLIC_PADDLE_PRICE_<PLAN>_<BILLING>
 * <PLAN> is PRO, BUSINESS or ENTERPRISE and <BILLING> is MONTHLY or YEARLY.
 * Paddle needs its API key too: without it a payment cannot be confirmed, so no payment is started.
 * Test keys are recognised by their prefix and go to the provider's test system.
 */
export type Provider = "creem" | "paddle";
type Status = { status: "pending" } | { status: "paid"; key: string; plan: PaidPlan; billing: Billing; email?: string };

const env = (name: string) => process.env[name]?.trim() || "";
const productFor = (p: Provider, plan: PaidPlan, billing: Billing) => env(`${p === "creem" ? "CREEM_PRODUCT" : "NEXT_PUBLIC_PADDLE_PRICE"}_${plan}_${billing}`.toUpperCase());
const offers = planIds.filter(isPaidPlan).flatMap((plan) => billings.map((billing) => ({ plan, billing })));

export function activeProvider(plan: PaidPlan, billing: Billing): Provider | null {
  if (!hasSecret) return null;
  if (env("CREEM_API_KEY") && productFor("creem", plan, billing)) return "creem";
  if (env("PADDLE_API_KEY") && productFor("paddle", plan, billing) && /^(live|test)_/.test(env("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN"))) return "paddle";
  return null;
}

/** True when at least one plan can be paid by card. */
export const takesCards = () => offers.some((o) => activeProvider(o.plan, o.billing));

async function call(provider: Provider, path: string, body?: unknown) {
  const key = env(provider === "creem" ? "CREEM_API_KEY" : "PADDLE_API_KEY");
  const base = provider === "creem"
    ? env("CREEM_API_URL") || (key.startsWith("creem_test_") ? "https://test-api.creem.io" : "https://api.creem.io")
    : env("PADDLE_API_URL") || (key.includes("_sdbx_") ? "https://sandbox-api.paddle.com" : "https://api.paddle.com");
  const res = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(provider === "creem" ? { "x-api-key": key } : { Authorization: `Bearer ${key}` }) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(`${provider} answered ${res.status}: ${JSON.stringify(data)?.slice(0, 400)}`), { status: res.status });
  return data;
}

/** Creem gives the address of its payment page. Paddle opens over our own page and only needs the price. */
export async function startCardPayment(provider: Provider, plan: PaidPlan, billing: Billing, email: string, origin: string): Promise<{ url: string } | { priceId: string }> {
  if (provider === "creem") {
    const data = await call("creem", "/v1/checkouts", {
      product_id: productFor("creem", plan, billing),
      customer: { email },
      metadata: { plan, billing, email, started_at: String(Date.now()) },
      success_url: `${origin}/checkout/done?provider=creem`,
    });
    if (!data.checkout_url) throw new Error("creem sent no checkout address");
    return { url: data.checkout_url };
  }
  return { priceId: productFor("paddle", plan, billing) };
}

/** Asks the provider whether the payment went through. Only then is a key made. */
export async function cardPaymentStatus(provider: Provider, id: string): Promise<Status> {
  if (provider === "paddle") return paddleStatus(id);
  const data = await call("creem", `/v1/checkouts?checkout_id=${encodeURIComponent(id)}`);
  const meta = data.metadata ?? {};
  if (data.status !== "completed") return { status: "pending" };
  const bought = typeof data.product === "string" ? data.product : data.product?.id;
  const offer = bought && offers.find((o) => productFor(provider, o.plan, o.billing) === bought);
  if (!offer) throw new Error("The payment does not match a plan.");
  return { status: "paid", ...offer, email: meta.email, key: createPaidKey(offer.plan, offer.billing, `${provider}:${id}`, Number(meta.started_at)) };
}

/** custom_data is written by the browser, so the plan and the date come from Paddle's own record of the payment. */
async function paddleStatus(id: string): Promise<Status> {
  const { data } = await call("paddle", `/transactions/${encodeURIComponent(id)}`);
  if (data.status !== "paid" && data.status !== "completed") return { status: "pending" };
  const price = data.items?.[0]?.price?.id;
  const offer = price && offers.find((o) => productFor("paddle", o.plan, o.billing) === price);
  const paidAt = Date.parse(data.billed_at ?? data.created_at);
  if (!offer || !paidAt) throw new Error("The payment does not match a plan.");
  const email = data.custom_data?.email;
  return { status: "paid", ...offer, email: typeof email === "string" ? email : undefined, key: createPaidKey(offer.plan, offer.billing, `paddle:${id}`, paidAt) };
}
