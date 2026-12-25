import { readKey, takeHit } from "./keys";
import { dailyLimit, isPaidPlan, type PaidPlan } from "./plans";

/*
 * Upstash Redis over its REST address. Without the two UPSTASH_ variables nothing is stored:
 * keys still work, because they are signed, and requests are counted in memory.
 *
 *   ab:email:<email>  the free key of this address
 *   ab:key:<key>      { email, market, plan, limit, createdAt }
 *   ab:mail:<email>   exists while this address must not get another email
 *   ab:paid:<key>     { plan, until } of a renewed key
 *   ab:order: ...     crypto orders, see lib/checkout/nowpayments.ts
 *   ab:invoice: ...   invoices, see lib/invoices.ts
 *   listings:<cc>     a partner feed, see lib/feed.ts
 *   listings:index    when each partner feed arrived
 *   ab:use:<...>      request counters, removed by Redis when they run out
 */
const base = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/$/, "");
const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
export const hasStore = Boolean(base && token);

/** Runs the commands together: all of them or none. */
export async function redis(...commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${base}/multi-exec`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  const data = (await res.json().catch(() => null)) as { result?: unknown; error?: string }[] | { error?: string } | null;
  if (!res.ok || !Array.isArray(data)) throw new Error(`Upstash answered ${res.status}`);
  const failed = data.find((x) => x.error);
  if (failed) throw new Error(`Upstash: ${failed.error}`);
  return data.map((x) => x.result);
}

/** Saves the key as the one free key of this address. If the address has a working key, that one is returned. */
export async function saveFreeKey(email: string, market: string, key: string): Promise<{ key: string; isNew: boolean }> {
  const owner = `ab:email:${email}`;
  const [set, current] = await redis(["SET", owner, key, "NX"], ["GET", owner]);
  // A key signed with an older KEY_SECRET no longer works, so it is replaced.
  if (set !== "OK" && typeof current === "string" && typeof readKey(current) === "object") return { key: current, isNew: false };
  const record = JSON.stringify({ email, market, plan: "free", limit: dailyLimit.free, createdAt: new Date().toISOString() });
  await redis(["SET", owner, key], ["SET", `ab:key:${key}`, record]);
  return { key, isNew: true };
}

/** At most one key email per address in ten minutes, so the form cannot be used to flood an inbox. */
export async function claimMail(email: string) {
  const [set] = await redis(["SET", `ab:mail:${email}`, 1, "NX", "EX", 600]);
  return set === "OK";
}
export const releaseMail = (email: string) => redis(["DEL", `ab:mail:${email}`]);

/** Moves the end of a paid key forward. Returns false when it already reached that date. */
export async function saveRenewal(key: string, plan: PaidPlan, until: number) {
  const known = await loadRenewal(key);
  if (known && known.until >= until) return false;
  await redis(["SET", `ab:paid:${key}`, JSON.stringify({ plan, until })]);
  return true;
}
async function loadRenewal(key: string): Promise<{ plan: PaidPlan; until: number } | null> {
  const [value] = await redis(["GET", `ab:paid:${key}`]);
  const saved = typeof value === "string" ? JSON.parse(value) : null;
  return isPaidPlan(saved?.plan) && typeof saved.until === "number" ? saved : null;
}

/** The plan of a key whose own end date has passed but whose subscription was renewed, or null. */
const renewed = new Map<string, { plan: PaidPlan; until: number; at: number }>();
export async function renewedPlan(key: string): Promise<PaidPlan | null> {
  if (!hasStore) return null;
  let entry = renewed.get(key);
  if (!entry || entry.until < Date.now() || Date.now() - entry.at > 300_000) {
    const saved = await loadRenewal(key);
    if (!saved || saved.until < Date.now()) return null;
    if (renewed.size > 5000) renewed.clear();
    renewed.set(key, (entry = { ...saved, at: Date.now() }));
  }
  return entry.plan;
}

/** Counts a request for all servers together. If Redis does not answer, this server counts alone. */
export async function takeSharedHit(who: string, limit: number, windowMs: number) {
  if (!hasStore) return takeHit(who, limit, windowMs);
  const slot = Math.floor(Date.now() / windowMs);
  const id = `ab:use:${windowMs}:${slot}:${who}`;
  try {
    const [n] = (await redis(["INCR", id], ["PEXPIRE", id, windowMs])) as [number, number];
    return { ok: n <= limit, remaining: Math.max(0, limit - n), reset: Math.ceil(((slot + 1) * windowMs) / 1000) };
  } catch (err) {
    console.error("Shared counter failed:", err instanceof Error ? err.message : err);
    return takeHit(who, limit, windowMs);
  }
}
