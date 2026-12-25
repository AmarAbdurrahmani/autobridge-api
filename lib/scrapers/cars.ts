import type { CarRow, CarsResponse, Mode, Query } from "../cars";
import { byCc, markets, type Market } from "../markets";
import { autoScout24Makes, autoScout24Markets, autoScout24Models, CACHE_SECONDS, searchAutoScout24 } from "./autoscout24";

/*
 * Every row comes from a real advert. A market without a source answers with no rows and
 * `live: false`. When a source does not answer and nothing is cached, SourceError is thrown.
 */
export class SourceError extends Error {}
const connected = new Set(autoScout24Markets);
export const isConnected = (cc: string) => connected.has(cc);
const NOT_CONNECTED = "This market is not connected yet.";

async function ask<T>(cc: string, work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (err) {
    console.error(`Source for ${cc} failed:`, err instanceof Error ? err.message : err);
    throw new SourceError(`The source of ${byCc.get(cc)!.name} is not answering. Try again in a few minutes.`);
  }
}

const modeOf = (fetchedAt: string): Mode => (Date.now() - Date.parse(fetchedAt) <= CACHE_SECONDS * 1000 ? "live" : "cached");

export const emptyCars = (market: Market, page = 1): CarsResponse => ({
  cc: market.cc, market: market.name, source: market.domain, live: false, mode: "none",
  ...(!isConnected(market.cc) && { message: NOT_CONNECTED }),
  total: 0, pages: 0, page, fetchedAt: new Date().toISOString(), rows: [],
});

export async function getCars(market: Market, q: Query): Promise<CarsResponse> {
  const page = q.page ?? 1, limit = q.limit ?? 20, { cc } = market;
  if (!isConnected(cc)) return emptyCars(market, page);
  const found = await ask(cc, searchAutoScout24(cc, q, (page - 1) * limit, limit));
  remember(cc, found.rows);
  return {
    cc, market: market.name, source: market.domain, live: true, mode: modeOf(found.fetchedAt),
    total: found.total, pages: Math.ceil(found.reach / limit), page, fetchedAt: found.fetchedAt, rows: found.rows,
  };
}

/** Cars of all connected markets, taken in turns. A market that does not answer is left out. */
export async function getAllCars(q: Query): Promise<CarsResponse> {
  const page = q.page ?? 1, limit = q.limit ?? 20, start = (page - 1) * limit;
  const list = markets.filter((m) => isConnected(m.cc)), n = list.length;
  // Position i of the answer is listing floor(i / n) of market i % n.
  const before = (i: number, m: number) => Math.floor((i + n - 1 - m) / n);
  const settled = await Promise.allSettled(list.map(async (market, m) => {
    const from = before(start, m), count = before(start + limit, m) - from;
    const found = await ask(market.cc, searchAutoScout24(market.cc, q, from, Math.max(1, count)));
    remember(market.cc, found.rows);
    return { found, rows: count ? found.rows.map((row) => ({ cc: market.cc, ...row })) : [] };
  }));
  const parts = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  if (!parts.length) throw new SourceError("No source is answering. Try again in a few minutes.");
  const depth = Math.max(...parts.map((x) => x.rows.length));
  const rows = Array.from({ length: depth }, (_, i) => parts.flatMap((x) => x.rows[i] ?? [])).flat();
  const fetchedAt = parts.map((x) => x.found.fetchedAt).sort()[0];
  return {
    cc: "all", market: "All markets", source: "all", live: true, mode: modeOf(fetchedAt),
    total: parts.reduce((sum, x) => sum + x.found.total, 0),
    pages: Math.ceil((n * Math.max(...parts.map((x) => x.found.reach))) / limit), page, fetchedAt, rows,
  };
}

/** Rows this server has handed out, so /listing can find them without opening the source's detail pages. */
const seen = new Map<string, CarRow>();
function remember(cc: string, rows: CarRow[]) {
  for (const row of rows) seen.set(`${cc}:${row.id}`, row);
  for (const key of seen.keys()) {
    if (seen.size <= 5000) break;
    seen.delete(key);
  }
}

export async function findListing(cc: string, id: string): Promise<CarRow | null> {
  if (!isConnected(cc)) return null;
  const known = seen.get(`${cc}:${id}`);
  if (known) return known;
  // Another server may have handed it out: look at the market's newest page too.
  const { rows } = await ask(cc, searchAutoScout24(cc, {}, 0, 50));
  return rows.find((r) => r.id === id) ?? null;
}

export async function listMakes(cc: string) {
  return isConnected(cc) ? (await ask(cc, autoScout24Makes(cc))).map((x) => ({ make: x.slug, name: x.name })) : [];
}
export async function listModels(cc: string, make: string) {
  return isConnected(cc) ? (await ask(cc, autoScout24Models(cc, make))).map((x) => ({ model: x.slug, name: x.name })) : [];
}
