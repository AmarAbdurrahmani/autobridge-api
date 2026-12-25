import { activeProvider, cardPaymentStatus, startCardPayment } from "@/lib/checkout/card";
import { clientIp, isEmail, notify, takeHit } from "@/lib/keys";
import { isPaidPlan } from "@/lib/plans";
import { site } from "@/lib/site";

const fail = (code: string, status: number) => Response.json({ error: code }, { status });

/** POST { email, plan }: answers with the address of the payment page. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; plan?: unknown } | null;
  if (!isEmail(body?.email)) return fail("invalid_email", 400);
  if (!isPaidPlan(body.plan)) return fail("bad_request", 400);
  if (!takeHit(`card:${clientIp(req)}`, 15, 3_600_000).ok) return fail("rate_limited", 429);
  const provider = activeProvider(body.plan);
  if (!provider) return fail("not_configured", 503);
  try {
    const origin = site.url.includes("localhost") ? new URL(req.url).origin : site.url;
    const url = await startCardPayment(provider, body.plan, body.email.trim().toLowerCase(), origin);
    if (!url) throw new Error(`${provider} sent no checkout address`);
    return Response.json({ url, provider });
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
  if (!activeProvider("pro") && !activeProvider("business") && !activeProvider("enterprise")) return fail("not_configured", 503);
  try {
    const result = await cardPaymentStatus(provider, id);
    if (result.status === "paid" && !announced.has(id)) {
      announced.add(id);
      await notify({ type: "card_payment", provider, id, email: result.email, plan: result.plan, key: result.key });
    }
    return Response.json(result.status === "paid" ? { status: "paid", key: result.key, plan: result.plan } : result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Card status failed:", err);
    return fail("provider_error", 502);
  }
}
