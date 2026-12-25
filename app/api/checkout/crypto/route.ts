import { cleanTxid, CheckoutError, createQuote, readQuote, verifyPayment } from "@/lib/checkout/crypto";
import { networkById, type NetworkId } from "@/lib/checkout/networks";
import { clientIp, createPaidKey, isEmail, notify, takeHit } from "@/lib/keys";
import { isBilling, isPaidPlan } from "@/lib/plans";

const fail = (code: string, status: number) => Response.json({ error: code }, { status });
const caught = (err: unknown) => {
  if (err instanceof CheckoutError) return fail(err.code, err.status);
  console.error("Crypto checkout failed:", err);
  return fail("server_error", 500);
};

/** GET ?plan=pro&billing=yearly&network=btc: wallet address and exact amount for one payment. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const plan = q.get("plan"), billing = q.get("billing") ?? "monthly", network = q.get("network") ?? "";
  if (!isPaidPlan(plan) || !isBilling(billing) || !networkById.has(network)) return fail("bad_request", 400);
  if (!takeHit(`quote:${clientIp(req)}`, 40, 3_600_000).ok) return fail("rate_limited", 429);
  try {
    return Response.json(await createQuote(plan, billing, network as NetworkId), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return caught(err);
  }
}

/*
 * First email to use a transaction keeps it. This lives in memory, so store used
 * transactions in a database before you rely on it across several instances.
 */
const used = new Map<string, string>();

/** POST { email, token, txid }: checks the blockchain and answers with the API key. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; token?: unknown; txid?: unknown } | null;
  if (!isEmail(body?.email)) return fail("invalid_email", 400);
  const txid = typeof body.txid === "string" ? cleanTxid(body.txid) : "";
  if (!/^[0-9a-f]{64}$/.test(txid)) return fail("invalid_txid", 400);
  if (typeof body.token !== "string") return fail("bad_quote", 400);
  if (!takeHit(`verify:${clientIp(req)}`, 30, 600_000).ok) return fail("rate_limited", 429);
  try {
    const email = body.email.trim().toLowerCase();
    const quote = readQuote(body.token);
    const paidAt = await verifyPayment(quote, txid);
    const owner = used.get(txid);
    if (owner && owner !== email) return fail("already_used", 409);
    used.set(txid, email);
    const key = createPaidKey(quote.plan, quote.billing, `${quote.network}:${txid}`, paidAt);
    if (!owner) await notify({ type: "crypto_payment", email, plan: quote.plan, billing: quote.billing, network: quote.network, txid, key });
    return Response.json({ key, plan: quote.plan });
  } catch (err) {
    return caught(err);
  }
}
