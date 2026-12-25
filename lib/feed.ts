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

/** Who delivered the listings that are stored right now. Asks the database itself, not the copy that pages use. */
export async function storedSource(cc: string): Promise<string | null> {
  const [value] = await redis(["GET", `listings:${cc}`]);
  return typeof value === "string" ? (JSON.parse(value) as Feed).source : null;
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
