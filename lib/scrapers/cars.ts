import { getListing, searchCars, type CarRow, type CarsResponse, type Query } from "../cars";
import { byCc } from "../markets";
import { CACHE_SECONDS, searchAutoScout24 } from "./autoscout24";

/** Markets with a real source. Mark the market as `live` in lib/markets.ts too. */
const sources: Record<string, (q: Query) => ReturnType<typeof searchAutoScout24>> = { de: searchAutoScout24 };

/** Rows this server has handed out, so /listing can find them without opening the source's detail pages. */
const seen = new Map<string, CarRow>();
function remember(cc: string, rows: CarRow[]) {
  for (const row of rows) seen.set(`${cc}:${row.id}`, row);
  for (const key of seen.keys()) {
    if (seen.size <= 5000) break;
    seen.delete(key);
  }
}

/**
 * Cars of one market. `mode` always says what the rows are:
 *   live    read from the source within the last ten minutes
 *   cached  real, but older, because a refresh is due or failed
 *   sample  generated examples: the market has no source yet, or the source is not answering
 */
export async function getCars(cc: string, q: Query, origin: string): Promise<CarsResponse | null> {
  const market = byCc.get(cc);
  if (!market) return null;
  if (sources[cc]) {
    try {
      const found = await sources[cc](q);
      remember(cc, found.rows);
      const fresh = Date.now() - Date.parse(found.fetchedAt) <= CACHE_SECONDS * 1000;
      return {
        cc, market: market.name, source: market.domain, mode: fresh ? "live" : "cached", total: found.total,
        pages: found.pages, page: q.page ?? 1, fetchedAt: found.fetchedAt, rows: found.rows,
      };
    } catch (err) {
      console.error(`Live source for ${cc} failed:`, err instanceof Error ? err.message : err);
    }
  }
  return searchCars(cc, q, origin);
}

export const findListing = (cc: string, id: string, origin: string) => seen.get(`${cc}:${id}`) ?? getListing(cc, id, origin);
