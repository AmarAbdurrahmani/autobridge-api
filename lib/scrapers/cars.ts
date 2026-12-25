import type { CarRow, CarsResponse, Mode, Query } from "../cars";
import { fedMarkets, filterFeed, readFeed, titleHas } from "../feed";
import { byCc, markets, type Market } from "../markets";
import { autoScout24Makes, autoScout24Markets, autoScout24Models, CACHE_SECONDS, searchAutoScout24, type Found } from "./autoscout24";

/*
 * Rows come from AutoScout24 or from a partner feed. A market with neither answers with no rows and
 * `live: false`. When a source does not answer and nothing is cached, SourceError is thrown.
 */
export class SourceError extends Error {}
const connected = new Set(autoScout24Markets);
const NOT_CONNECTED = "Coming soon: this market has no listings yet.";

/** Country codes that have listings now. A partner feed counts while it is younger than 24 hours. */
export async function liveMarkets(): Promise<string[]> {
  const fed = await fedMarkets().catch(() => []) as string[];
  return markets.map((m) => m.cc).filter((cc) => connected.has(cc) || fed.includes(cc));
}
export const isLive = async (cc: string) => connected.has(cc) || Boolean(await ask(cc, readFeed(cc)));

/** `count` listings from position `start`, whatever the source. Null when the market has none. */
async function search(cc: string, q: Query, start: number, count: number): Promise<(Found & { source?: string }) | null> {
  if (connected.has(cc)) return searchAutoScout24(cc, q, start, count);
  const feed = await readFeed(cc);
  if (!feed) return null;
  const rows = filterFeed(feed.rows, q);
  return { total: rows.length, reach: rows.length, fetchedAt: feed.at, rows: rows.slice(start, start + count), source: feed.source };
}

async function ask<T>(cc: string, work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (err) {
    console.error(`Source for ${cc} failed:`, err instanceof Error ? err.message : err);
    throw new SourceError(`The source of ${byCc.get(cc)!.name} is not answering. Try again in a few minutes.`);
  }
}

const modeOf = (fetchedAt: string, fed = false): Mode => (fed || Date.now() - Date.parse(fetchedAt) <= CACHE_SECONDS * 1000 ? "live" : "cached");

export const emptyCars = (market: Market, page = 1): CarsResponse => ({
  cc: market.cc, market: market.name, source: market.domain, live: false, mode: "none",
  ...(!connected.has(market.cc) && { message: NOT_CONNECTED }),
  total: 0, pages: 0, page, fetchedAt: new Date().toISOString(), rows: [],
});

export async function getCars(market: Market, q: Query): Promise<CarsResponse> {
  const page = q.page ?? 1, limit = q.limit ?? 20, { cc } = market;
  const found = await ask(cc, search(cc, q, (page - 1) * limit, limit));
  if (!found) return emptyCars(market, page);
  remember(cc, found.rows);
  return {
    cc, market: market.name, source: found.source ?? market.domain, live: true, mode: modeOf(found.fetchedAt, !connected.has(cc)),
    total: found.total, pages: Math.ceil(found.reach / limit), page, fetchedAt: found.fetchedAt, rows: found.rows,
  };
}

/** Cars of all connected markets, taken in turns. A market that does not answer is left out. */
export async function getAllCars(q: Query): Promise<CarsResponse> {
  const page = q.page ?? 1, limit = q.limit ?? 20, start = (page - 1) * limit;
  const live = await liveMarkets();
  const list = markets.filter((m) => live.includes(m.cc));
  const read = async (market: Market, at: number, count: number) => {
    const found = await ask(market.cc, search(market.cc, q, at, count));
    if (!found) throw new SourceError(`${market.name} has no listings.`);
    return found;
  };
  // How many listings each market can give. A small feed then runs out without leaving gaps in the pages.
  const settled = await Promise.allSettled(list.map(async (market) => ({ market, found: await read(market, 0, 1) })));
  const parts = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  if (!parts.length) throw new SourceError("No source is answering. Try again in a few minutes.");

  // Round after round, each market that still has listings gives one. `turns` are those of this page.
  const turns: { cc: string; at: number }[] = [];
  const deepest = Math.max(...parts.map((x) => x.found.reach));
  for (let at = 0, i = 0; at < deepest && i < start + limit; at++) {
    for (const { market, found } of parts) {
      if (at < found.reach && i++ >= start && turns.length < limit) turns.push({ cc: market.cc, at });
    }
  }
  const picked = new Map<string, CarRow>();
  await Promise.allSettled(parts.map(async ({ market }) => {
    const mine = turns.filter((x) => x.cc === market.cc);
    if (!mine.length) return;
    const { rows } = await read(market, mine[0].at, mine.length);
    remember(market.cc, rows);
    rows.forEach((row, i) => picked.set(`${market.cc}:${mine[0].at + i}`, row));
  }));
  const rows = turns.flatMap(({ cc, at }) => {
    const row = picked.get(`${cc}:${at}`);
    return row ? [{ cc, ...row }] : [];
  });
  // Partner feeds are left out here: they are daily, and one of them would make the whole answer look old.
  const times = parts.filter((x) => !x.found.source).map((x) => x.found.fetchedAt).sort();
  const fetchedAt = times[0] ?? parts[0].found.fetchedAt;
  return {
    cc: "all", market: "All markets", source: "all", live: true, mode: modeOf(fetchedAt),
    total: parts.reduce((sum, x) => sum + x.found.total, 0),
    pages: Math.ceil(parts.reduce((sum, x) => sum + x.found.reach, 0) / limit), page, fetchedAt, rows,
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
  if (!connected.has(cc)) return (await ask(cc, readFeed(cc)))?.rows.find((r) => r.id === id) ?? null;
  const known = seen.get(`${cc}:${id}`);
  if (known) return known;
  // Another server may have handed it out: look at the market's newest page too.
  const { rows } = await ask(cc, searchAutoScout24(cc, {}, 0, 50));
  return rows.find((r) => r.id === id) ?? null;
}

export async function listMakes(cc: string) {
  if (!connected.has(cc)) {
    const feed = await ask(cc, readFeed(cc));
    if (!feed) return [];
    const known = await ask("de", autoScout24Makes("de"));
    return known.filter((x) => feed.rows.some((r) => titleHas(r, x.slug))).map((x) => ({ make: x.slug, name: x.name }));
  }
  return (await ask(cc, autoScout24Makes(cc))).map((x) => ({ make: x.slug, name: x.name }));
}
export async function listModels(cc: string, make: string) {
  if (!connected.has(cc)) {
    // In a feed the model is the word after the make.
    const rows = filterFeed((await ask(cc, readFeed(cc)))?.rows ?? [], { make });
    const words = rows.flatMap((r) => r.t.toLowerCase().split(make)[1]?.trim().split(/\s+/)[0]?.match(/^[a-z0-9-]+$/)?.[0] ?? []);
    return [...new Set(words)].sort().map((x) => ({ model: x, name: x.toUpperCase() }));
  }
  return (await ask(cc, autoScout24Models(cc, make))).map((x) => ({ model: x.slug, name: x.name }));
}
