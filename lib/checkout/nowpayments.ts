import { createHmac, randomBytes } from "node:crypto";
import { newInvoice, nextInvoiceNumber, saveInvoice, type Invoice } from "../invoices";
import { createPaidKey, hasSecret, notify, sameText } from "../keys";
import { sendPurchaseMail } from "../mail";
import { amountDue, type Billing, type PaidPlan } from "../plans";
import { hasStore, redis } from "../store";

/*
 * Crypto payments through NOWPayments (https://documenter.getpostman.com/view/7907941/2s93JusNJt).
 *
 *   ab:order:<id>  what was ordered, written when the payment page is made
 *   ab:sale:<id>   the first confirmed payment of the order; fixes the date, so the key is always the same
 *   ab:done:<id>   { key, plan, invoiceId } once the key is active
 *   ab:hold:<id>   why a payment waits for a person
 *
 * The order id is random and secret: whoever has it can read the key on /checkout/done.
 */
const env = (name: string) => process.env[name]?.trim() || "";
const API = env("NOWPAYMENTS_API_URL") || "https://api.nowpayments.io";
const KEEP = 90 * 86_400;
export const takesCrypto = () => Boolean(env("NOWPAYMENTS_API_KEY") && env("NOWPAYMENTS_IPN_SECRET") && hasSecret && hasStore);
export const isOrderId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);

type Order = { email: string; plan: PaidPlan; billing: Billing; usd: number; npInvoice: string };
type Sale = { paidAt: number; invoiceId: string; paymentId: string; amount: number; coin: string };
type Done = { key: string; plan: PaidPlan; invoiceId: string };
const parse = <T>(v: unknown) => (typeof v === "string" ? (JSON.parse(v) as T) : null);

/** Makes a payment page at NOWPayments. The price comes from lib/plans.ts, never from the browser. */
export async function createCryptoInvoice(plan: PaidPlan, billing: Billing, email: string, origin: string) {
  const id = randomBytes(16).toString("hex"), usd = amountDue("USD", plan, billing);
  const res = await fetch(`${API}/v1/invoice`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(12_000),
    headers: { "Content-Type": "application/json", "x-api-key": env("NOWPAYMENTS_API_KEY") },
    body: JSON.stringify({
      price_amount: usd, price_currency: "usd", order_id: id, order_description: `AutoBridge API ${plan} (${billing})`,
      ipn_callback_url: `${origin}/api/payments/nowpayments/webhook`,
      success_url: `${origin}/checkout/done?provider=nowpayments&id=${id}`, partially_paid_url: `${origin}/checkout/done?provider=nowpayments&id=${id}`, cancel_url: `${origin}/#pricing`,
    }),
  });
  const data = (await res.json().catch(() => null)) as { id?: string | number; invoice_url?: string; message?: string } | null;
  if (!res.ok || !data?.id || !data.invoice_url?.startsWith("https://")) throw new Error(`NOWPayments answered ${res.status}: ${data?.message ?? "no payment page"}`);
  const order: Order = { email, plan, billing, usd, npInvoice: String(data.id) };
  await redis(["SET", `ab:order:${id}`, JSON.stringify(order), "EX", KEEP]);
  return { url: data.invoice_url, order: id };
}

/** For the page the customer returns to. */
export async function cryptoStatus(id: string) {
  const [done, hold, order] = await redis(["GET", `ab:done:${id}`], ["GET", `ab:hold:${id}`], ["GET", `ab:order:${id}`]);
  const paid = parse<Done>(done);
  if (paid) return { status: "paid" as const, ...paid };
  return { status: hold ? ("review" as const) : order ? ("pending" as const) : ("unknown" as const) };
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
const sorted = (v: Json, lists: boolean): Json =>
  Array.isArray(v) && lists ? v.map((x) => sorted(x, lists))
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x, lists)]))
    : v;

/**
 * x-nowpayments-sig is the HMAC-SHA512 of the body with its keys sorted. The examples in the
 * documentation treat lists in two ways (as lists, or as objects with numbers), so both count.
 */
export function isFromNowPayments(header: string | null, payload: Json) {
  const given = (header ?? "").trim().toLowerCase();
  return [true, false].some((lists) => sameText(given, createHmac("sha512", env("NOWPAYMENTS_IPN_SECRET")).update(JSON.stringify(sorted(payload, lists))).digest("hex")));
}

export type Payment = {
  payment_id?: string | number; parent_payment_id?: string | number | null; invoice_id?: string | number | null; order_id?: string | null; payment_status?: string;
  price_amount?: string | number; price_currency?: string; pay_amount?: string | number; actually_paid?: string | number; pay_currency?: string;
};

/** Reasons to let a person look first. NOWPayments advises against unlocking anything for repeated deposits. */
function doubt(p: Payment, order: Order) {
  if (p.payment_status === "partially_paid") return "partially paid";
  if (p.parent_payment_id) return "repeated or wrong-asset deposit";
  if (p.price_currency?.toLowerCase() !== "usd" || Number(p.price_amount) !== order.usd) return "price does not match the order";
  if (p.invoice_id && String(p.invoice_id) !== order.npInvoice) return "invoice does not match the order";
  if (!(Number(p.actually_paid) >= Number(p.pay_amount) * 0.95)) return "less was paid than asked";
  return null;
}

/** Handles a signed event. Running it twice for the same payment changes nothing. */
export async function handlePayment(p: Payment, origin: string): Promise<"activated" | "held" | "ignored"> {
  if (p.payment_status !== "finished" && p.payment_status !== "partially_paid") return "ignored";
  const id = p.order_id, paymentId = String(p.payment_id ?? "");
  if (!isOrderId(id) || !paymentId) return "ignored";
  const [saved, before] = await redis(["GET", `ab:order:${id}`], ["GET", `ab:sale:${id}`]);
  const order = parse<Order>(saved);
  if (!order) { console.error(`NOWPayments payment ${paymentId} has no order here.`); return "ignored"; }

  const why = doubt(p, order), known = parse<Sale>(before);
  if (why || (known && known.paymentId !== paymentId)) {
    const reason = why ?? "second payment for the same order";
    await redis(["SET", `ab:hold:${id}`, JSON.stringify({ reason, paymentId }), "EX", KEEP]);
    console.error(`NOWPayments payment ${paymentId} needs a look: ${reason}.`);
    await notify({ type: "crypto_payment_review", reason, paymentId, email: order.email, plan: order.plan, billing: order.billing });
    return "held";
  }

  const first: Sale = { paidAt: Date.now(), invoiceId: randomBytes(16).toString("hex"), paymentId, amount: Number(p.actually_paid), coin: String(p.pay_currency ?? "").toUpperCase().slice(0, 20) };
  const [, kept] = await redis(["SET", `ab:sale:${id}`, JSON.stringify(first), "NX"], ["GET", `ab:sale:${id}`]);
  const sale = parse<Sale>(kept)!;
  const key = createPaidKey(order.plan, order.billing, `nowpayments:${id}`, sale.paidAt);
  const invoice: Invoice = newInvoice({
    id: sale.invoiceId, number: await nextInvoiceNumber(id, sale.paidAt), paidAt: sale.paidAt, email: order.email, plan: order.plan, billing: order.billing,
    usd: order.usd, crypto: { amount: sale.amount, coin: sale.coin }, paymentId: sale.paymentId,
  });
  await saveInvoice(invoice, key);
  const done: Done = { key, plan: order.plan, invoiceId: invoice.id };
  const [, mail] = await redis(["SET", `ab:done:${id}`, JSON.stringify(done)], ["SET", `ab:told:${id}`, 1, "NX", "EX", KEEP]);
  if (mail === "OK") {
    await Promise.all([
      sendPurchaseMail(order.email, key, invoice, `${origin}/api/invoices/${invoice.id}/pdf`),
      notify({ type: "crypto_payment", provider: "nowpayments", id: paymentId, email: order.email, plan: order.plan, billing: order.billing, invoice: invoice.number, key }),
    ]);
  }
  return "activated";
}
