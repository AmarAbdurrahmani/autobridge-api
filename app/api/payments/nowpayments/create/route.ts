import { createCryptoInvoice, cryptoStatus, isOrderId, takesCrypto } from "@/lib/checkout/nowpayments";
import { clientIp, isEmail, takeHit } from "@/lib/keys";
import { isBilling, isPaidPlan } from "@/lib/plans";
import { site } from "@/lib/site";

const fail = (code: string, status: number) => Response.json({ error: code }, { status });

/** POST { email, plan, billing }: answers with { url, order } of a payment page at NOWPayments. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; plan?: unknown; billing?: unknown } | null;
  if (!isEmail(body?.email)) return fail("invalid_email", 400);
  const { plan, billing = "monthly" } = body;
  if (!isPaidPlan(plan) || !isBilling(billing)) return fail("bad_request", 400);
  if (!takeHit(`coin:${clientIp(req)}`, 15, 3_600_000).ok) return fail("rate_limited", 429);
  if (!takesCrypto()) return fail("not_configured", 503);
  try {
    const origin = site.url.includes("localhost") ? new URL(req.url).origin : site.url;
    return Response.json(await createCryptoInvoice(plan, billing, body.email.trim().toLowerCase(), origin), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("NOWPayments checkout failed:", err instanceof Error ? err.message : err);
    return fail("provider_error", 502);
  }
}

/** GET ?id=<order>: used by the page the customer returns to after paying. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!isOrderId(id)) return fail("bad_request", 400);
  if (!takeHit(`status:${clientIp(req)}`, 120, 600_000).ok) return fail("rate_limited", 429);
  if (!takesCrypto()) return fail("not_configured", 503);
  try {
    const result = await cryptoStatus(id);
    if (result.status === "unknown") return fail("bad_request", 404);
    if (result.status === "review") return fail("wrong_amount", 409);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("NOWPayments status failed:", err instanceof Error ? err.message : err);
    return fail("provider_error", 502);
  }
}
