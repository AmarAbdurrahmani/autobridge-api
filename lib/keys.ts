import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { paidDays, planIds, type Billing, type PaidPlan, type PlanId } from "./plans";

/*
 * Keys are signed, so they work without a database: ab_<plan>_<market>_<expiry>_<id>_<signature>.
 * KEY_SECRET must be set in production. Without it free keys use a public
 * fallback, and paid keys and payments are switched off.
 */
export const hasSecret = Boolean(process.env.KEY_SECRET?.trim());
const secret = process.env.KEY_SECRET?.trim() || "autobridge-sample-data-only";
export const sign = (body: string, length = 16) => createHmac("sha256", secret).update(body).digest("hex").slice(0, length);

export function sameText(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const seal = (body: string) => `${body}_${sign(body)}`;

export const createKey = (market: string) => seal(`ab_free_${market}_0_${randomBytes(8).toString("hex")}`);

/** The same payment always gives the same key, so a page reload or a second click is harmless. */
export function createPaidKey(plan: PaidPlan, billing: Billing, paymentId: string, paidAt: number) {
  if (!hasSecret) throw new Error("KEY_SECRET is not set");
  const expires = Math.floor(paidAt / 1000) + paidDays[billing] * 86_400;
  return seal(`ab_${plan}_all_${expires.toString(36)}_${sign(`payment:${paymentId}`)}`);
}

export function readKey(key: string): { plan: PlanId; market: string } | "invalid" | "expired" {
  const cut = key.lastIndexOf("_");
  if (cut < 0 || !sameText(key.slice(cut + 1), sign(key.slice(0, cut)))) return "invalid";
  const [prefix, plan, market, expires] = key.split("_");
  if (prefix !== "ab" || !planIds.includes(plan as PlanId)) return "invalid";
  if (plan !== "free" && !hasSecret) return "invalid";
  if (expires !== "0" && parseInt(expires, 36) * 1000 < Date.now()) return "expired";
  return { plan: plan as PlanId, market };
}

/*
 * In-memory counter, per server instance. Keys are counted for all instances
 * together by takeSharedHit in lib/store.ts.
 */
const hits = new Map<string, { n: number; reset: number }>();
export function takeHit(who: string, limit: number, windowMs: number) {
  const now = Date.now();
  let entry = hits.get(who);
  if (!entry || entry.reset < now) {
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    entry = { n: 0, reset: now + windowMs };
    hits.set(who, entry);
  }
  entry.n++;
  return { ok: entry.n <= limit, remaining: Math.max(0, limit - entry.n), reset: Math.ceil(entry.reset / 1000) };
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
export const isEmail = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Sends sign-ups and payments to LEAD_WEBHOOK_URL when it is set. Never blocks the customer. */
export async function notify(event: Record<string, unknown>) {
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!hook) return;
  await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...event, at: new Date().toISOString() }),
    signal: AbortSignal.timeout(4000),
  }).catch((err) => console.error("Webhook failed:", err));
}
