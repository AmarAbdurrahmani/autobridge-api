import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/*
 * Keys are signed, not stored: ab_free_<market>_<random>_<signature>.
 * Set KEY_SECRET in production. Without it a public fallback is used, which is
 * only acceptable while the API serves sample data.
 */
const secret = process.env.KEY_SECRET || "autobridge-sample-data-only";
const sign = (body: string) => createHmac("sha256", secret).update(body).digest("hex").slice(0, 16);

export function createKey(market: string) {
  const body = `ab_free_${market}_${randomBytes(8).toString("hex")}`;
  return `${body}_${sign(body)}`;
}

export function isValidKey(key: string) {
  const cut = key.lastIndexOf("_");
  if (cut < 0) return false;
  const given = Buffer.from(key.slice(cut + 1));
  const wanted = Buffer.from(sign(key.slice(0, cut)));
  return key.startsWith("ab_free_") && given.length === wanted.length && timingSafeEqual(given, wanted);
}

/** The market a key is limited to, or "all". */
export const keyMarket = (key: string) => key.split("_")[2];

/*
 * In-memory counter. It is per server instance, so for strict limits across
 * several instances swap it for Redis or your database.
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
