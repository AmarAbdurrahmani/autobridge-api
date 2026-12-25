import { createPaidKey, hasSecret } from "../keys";
import { isPaidPlan, type PaidPlan } from "../plans";

/*
 * Card payments. Set the variables of ONE provider:
 *   Creem:  CREEM_API_KEY,  CREEM_PRODUCT_PRO,  CREEM_PRODUCT_BUSINESS,  CREEM_PRODUCT_ENTERPRISE
 *   Paddle: PADDLE_API_KEY, PADDLE_PRICE_PRO,   PADDLE_PRICE_BUSINESS,   PADDLE_PRICE_ENTERPRISE,
 *           NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
 * Test keys are recognised by their prefix and go to the provider's test system.
 */
export type Provider = "creem" | "paddle";
type Status = { status: "pending" } | { status: "paid"; key: string; plan: PaidPlan; email?: string };

const env = (name: string) => process.env[name]?.trim() || "";
const productFor = (p: Provider, plan: PaidPlan) => env(`${p === "creem" ? "CREEM_PRODUCT" : "PADDLE_PRICE"}_${plan.toUpperCase()}`);

export function activeProvider(plan: PaidPlan): Provider | null {
  if (!hasSecret) return null;
  if (env("CREEM_API_KEY") && productFor("creem", plan)) return "creem";
  if (env("PADDLE_API_KEY") && productFor("paddle", plan) && env("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN")) return "paddle";
  return null;
}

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

/** Creates the hosted payment page and returns its address. */
export async function startCardPayment(provider: Provider, plan: PaidPlan, email: string, origin: string): Promise<string> {
  const meta = { plan, email, started_at: String(Date.now()) };
  if (provider === "creem") {
    const data = await call("creem", "/v1/checkouts", {
      product_id: productFor("creem", plan),
      customer: { email },
      metadata: meta,
      success_url: `${origin}/checkout/done?provider=creem`,
    });
    return data.checkout_url;
  }
  const { data } = await call("paddle", "/transactions", {
    items: [{ price_id: productFor("paddle", plan), quantity: 1 }],
    custom_data: meta,
    // Paddle only accepts https pages on an approved domain. Otherwise your default payment link is used.
    ...(origin.startsWith("https://") && { checkout: { url: `${origin}/checkout/pay` } }),
  });
  return data.checkout.url;
}

/** Asks the provider whether the payment went through. Only then is a key made. */
export async function cardPaymentStatus(provider: Provider, id: string): Promise<Status> {
  const data = provider === "creem"
    ? await call("creem", `/v1/checkouts?checkout_id=${encodeURIComponent(id)}`)
    : (await call("paddle", `/transactions/${encodeURIComponent(id)}`)).data;
  const meta = (provider === "creem" ? data.metadata : data.custom_data) ?? {};
  const paid = provider === "creem" ? data.status === "completed" : data.status === "paid" || data.status === "completed";
  if (!paid) return { status: "pending" };
  const bought = provider === "creem" ? (typeof data.product === "string" ? data.product : data.product?.id) : data.items?.[0]?.price?.id;
  if (!isPaidPlan(meta.plan) || bought !== productFor(provider, meta.plan)) throw new Error("The payment does not match a plan.");
  return { status: "paid", plan: meta.plan, email: meta.email, key: createPaidKey(meta.plan, `${provider}:${id}`, Number(meta.started_at)) };
}
