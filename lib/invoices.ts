import { dailyLimit, paidDays, type Billing, type PaidPlan } from "./plans";
import { redis } from "./store";

/*
 * Invoices of crypto payments. Paddle sends its own invoices for card payments.
 *
 *   ab:invoice:<id>       the invoice; the id is random, so nobody can guess the address of the PDF
 *   ab:invoices:<key>     the invoices that belong to an API key: id and number
 *   ab:invoice-no:<order> the number given to an order
 *   ab:invoice-last       the last number given
 */
export type Invoice = {
  id: string; number: string; date: string; email: string; description: string; details: string[]; until: string;
  amount: number; currency: "USD"; crypto: { amount: string; coin: string }; paymentId: string;
};

const planName: Record<PaidPlan, string> = { pro: "Pro", business: "Business", enterprise: "Enterprise" };
const period: Record<Billing, string> = { monthly: "31 days of access", yearly: "12 months of access" };

export const newInvoice = (x: { id: string; number: string; paidAt: number; email: string; plan: PaidPlan; billing: Billing; usd: number; crypto: { amount: number; coin: string }; paymentId: string }): Invoice => ({
  id: x.id, number: x.number, date: new Date(x.paidAt).toISOString(), email: x.email, description: `AutoBridge API ${planName[x.plan]} plan, ${period[x.billing]}`,
  // Kept with the invoice, so that it stays the same when the plans change.
  details: ["Real car listings as JSON, all live markets on one API key", dailyLimit[x.plan] ? `Up to ${dailyLimit[x.plan]!.toLocaleString("en-US")} requests a day` : "No daily request limit"],
  until: new Date(x.paidAt + paidDays[x.billing] * 86_400_000).toISOString(),
  // Written out in full: 0.0000012 and not 1.2e-6.
  amount: x.usd, currency: "USD", crypto: { amount: x.crypto.amount.toLocaleString("en-US", { maximumFractionDigits: 12, useGrouping: false }), coin: x.crypto.coin }, paymentId: x.paymentId,
});

/** An order keeps its number, however often NOWPayments repeats its message. */
export async function nextInvoiceNumber(order: string, paidAt: number) {
  const slot = `ab:invoice-no:${order}`;
  let [n] = await redis(["GET", slot]);
  if (!n) {
    const [next] = await redis(["INCR", "ab:invoice-last"]);
    [, n] = await redis(["SET", slot, String(next), "NX"], ["GET", slot]);
  }
  return `AB-${new Date(paidAt).getUTCFullYear()}-${String(n).padStart(4, "0")}`;
}

export const saveInvoice = (invoice: Invoice, key: string) =>
  redis(["SET", `ab:invoice:${invoice.id}`, JSON.stringify(invoice)], ["HSET", `ab:invoices:${key}`, invoice.id, invoice.number]);

export async function loadInvoice(id: string): Promise<Invoice | null> {
  const [value] = await redis(["GET", `ab:invoice:${id}`]);
  return typeof value === "string" ? (JSON.parse(value) as Invoice) : null;
}

export async function invoicesOf(key: string): Promise<Invoice[]> {
  const [flat] = await redis(["HGETALL", `ab:invoices:${key}`]);
  const ids = Array.isArray(flat) ? flat.map(String).filter((_, i) => i % 2 === 0) : [];
  return (await Promise.all(ids.map(loadInvoice))).filter((x) => x !== null).sort((a, b) => b.date.localeCompare(a.date));
}
