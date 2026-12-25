import { activeProvider, cardPaymentStatus, startCardPayment, takesCards } from "@/lib/checkout/card";
import { clientIp, isEmail, notify, takeHit } from "@/lib/keys";
import { isBilling, isPaidPlan } from "@/lib/plans";
import { site } from "@/lib/site";

const fail = (code: string, status: number) => Response.json({ error: code }, { status });

/** POST { email, plan, billing }: answers with { url } of a payment page, or { priceId } for the Paddle window. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; plan?: unknown; billing?: unknown } | null;
  if (!isEmail(body?.email)) return fail("invalid_email", 400);
  const { plan, billing = "monthly" } = body;
  if (!isPaidPlan(plan) || !isBilling(billing)) return fail("bad_request", 400);
  if (!takeHit(`card:${clientIp(req)}`, 15, 3_600_000).ok) return fail("rate_limited", 429);
  const provider = activeProvider(plan, billing);
  if (!provider) return fail("not_configured", 503);
  try {
    const origin = site.url.includes("localhost") ? new URL(req.url).origin : site.url;
    return Response.json({ provider, ...(await startCardPayment(provider, plan, billing, body.email.trim().toLowerCase(), origin)) });
  } catch (err) {
    console.error("Card checkout failed:", err);
    return fail("provider_error", 502);
  }
}

const announced = new Set<string>();

/** GET ?provider=creem&id=ch_...: used by the page the customer returns to after paying. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const provider = q.get("provider"), id = q.get("id") ?? "";
  if ((provider !== "creem" && provider !== "paddle") || !/^[\w-]{8,80}$/.test(id)) return fail("bad_request", 400);
  if (!takeHit(`status:${clientIp(req)}`, 60, 600_000).ok) return fail("rate_limited", 429);
  if (!takesCards()) return fail("not_configured", 503);
  try {
    const result = await cardPaymentStatus(provider, id);
    if (result.status === "paid" && !announced.has(id)) {
      announced.add(id);
      await notify({ type: "card_payment", provider, id, email: result.email, plan: result.plan, billing: result.billing, key: result.key });
    }
    return Response.json(result.status === "paid" ? { status: "paid", key: result.key, plan: result.plan } : result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Card status failed:", err);
    return fail("provider_error", 502);
  }
}
