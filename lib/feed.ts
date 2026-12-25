import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import type { CarRow, Query } from "./cars";
import { markets } from "./markets";
import { autoScout24Markets } from "./scrapers/autoscout24";
import { hasStore, redis } from "./store";

/*
 * Partner feeds: listings that a partner or our own collector sends to /api/v1/ingest.
 * They stay in Upstash Redis under listings:<cc> for 24 hours. Each delivery replaces the one before.
 * Every market that does not come from AutoScout24 takes a feed.
 */
export const feedMarkets = markets.map((m) => m.cc).filter((cc) => !autoScout24Markets.includes(cc));
export const FEED_SECONDS = 86_400;
export const MAX_FEED_ROWS = 500;
type Feed = { at: string; source: string; rows: CarRow[] };

const TAG = "partner-feed";
const load = unstable_cache(async (cc: string): Promise<Feed | null> => {
  const [value] = await redis(["GET", `listings:${cc}`]);
  return typeof value === "string" ? (JSON.parse(value) as Feed) : null;
}, ["partner-feed-v1"], { tags: [TAG], revalidate: 600 });

/** When each market was last delivered. One small read tells which of them are live. */
const INDEX = "listings:index";
const loadIndex = unstable_cache(async (): Promise<string[]> => {
  const [flat] = await redis(["HGETALL", INDEX]);
  return Array.isArray(flat) ? flat.map(String) : [];
}, ["partner-feed-index-v1"], { tags: [TAG], revalidate: 600 });
const fresh = (at: string) => Date.now() - Date.parse(at) < FEED_SECONDS * 1000;

export async function fedMarkets(): Promise<string[]> {
  if (!hasStore) return [];
  const flat = await loadIndex();
  return feedMarkets.filter((cc) => { const i = flat.indexOf(cc); return i >= 0 && fresh(flat[i + 1]); });
}

/** The current feed of a market, or null when there is none or it is older than 24 hours. */
export async function readFeed(cc: string): Promise<Feed | null> {
  if (!hasStore || !feedMarkets.includes(cc)) return null;
  const feed = await load(cc);
  return feed?.rows.length && fresh(feed.at) ? feed : null;
}

/** Saves a delivery and refreshes the pages. An empty list takes the market offline. */
export async function saveFeed(cc: string, source: string, rows: CarRow[]) {
  const at = new Date().toISOString();
  await (rows.length
    ? redis(["SET", `listings:${cc}`, JSON.stringify({ at, source, rows }), "EX", FEED_SECONDS], ["HSET", INDEX, cc, at])
    : redis(["DEL", `listings:${cc}`], ["HDEL", INDEX, cc]));
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return rows.length ? new Date(Date.parse(at) + FEED_SECONDS * 1000).toISOString() : null;
}

const slugOf = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const short: Record<string, string> = { "mercedes-benz": "mercedes", volkswagen: "vw" };
/** Rows have no make field, so make and model are looked up as whole words in the title. */
export const titleHas = (row: CarRow, word: string) => [word, short[word]].some((w) => w && `-${slugOf(row.t)}-`.includes(`-${w}-`));

export const filterFeed = (rows: CarRow[], q: Query) =>
  rows.filter((r) => (!q.make || titleHas(r, q.make)) && (!q.model || titleHas(r, q.model)) && (!q.fuel || r.f === q.fuel));

const text = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const whole = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const https = (v: unknown) => text(v, 1000) && /^https:\/\/[^/\s]+\.[^/\s]+\/\S*$/.test(v);

/** Checks all 13 fields. Returns the clean row, or the names of the fields that are missing or wrong. */
export function checkRow(input: unknown): CarRow | string[] {
  const r = (input && typeof input === "object" ? input : {}) as Record<keyof CarRow, unknown>;
  const checks: Record<keyof CarRow, boolean> = {
    id: text(r.id, 80), src: text(r.src, 20), t: text(r.t, 160),
    p: whole(r.p, 1, 1e12), cur: typeof r.cur === "string" && /^[A-Z]{3}$/.test(r.cur), eur: whole(r.eur, 1, 1e8),
    y: whole(r.y, 1900, new Date().getFullYear() + 1), km: whole(r.km, 0, 5_000_000),
    f: ["petrol", "diesel", "hybrid", "electric"].includes(r.f as string), g: ["automatic", "manual"].includes(r.g as string),
    city: text(r.city, 80), img: https(r.img), u: https(r.u),
  };
  const names = Object.keys(checks) as (keyof CarRow)[];
  const bad = names.filter((n) => !checks[n]);
  return bad.length ? bad : (Object.fromEntries(names.map((n) => [n, r[n]])) as CarRow);
}
