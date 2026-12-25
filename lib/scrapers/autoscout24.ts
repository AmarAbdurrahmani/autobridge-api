import { unstable_cache } from "next/cache";
import type { CarRow, Query } from "../cars";
import { normalize } from "../normalize";

/*
 * Real listings from the public search pages of autoscout24.de.
 *
 * The request says who we are and stays inside the site's robots.txt: search pages under
 * /lst/<make> are open, while /lst?..., /angebote/ and the JSON endpoints are not. A 403 or
 * 429 means stop, so the site is then left alone for ten minutes.
 *
 * autoscout24.ch is not here on purpose: it answers with a bot check.
 */
const HOST = "https://www.autoscout24.de";
const AGENT = "AutoBridgeAPI/1.0";
export const CACHE_SECONDS = 600;
const PER_PAGE = 20;
const MAX_PAGES = 200;

const models: Record<string, string> = { "3-series": "3er", "5-series": "5er", "c-class": "c-klasse", "e-class": "e-klasse" };
const fuels: Record<string, string> = { petrol: "B", diesel: "D", electric: "E", hybrid: "2,3" };
const slug = /^[a-z0-9][a-z0-9-]{0,39}$/;

type Page = { total: number; fetchedAt: string; rows: CarRow[] };
type Listing = {
  id?: string; url?: string; images?: string[];
  price?: { priceRaw?: number };
  vehicle?: { make?: string; model?: string; modelVersionInput?: string | null; fuel?: string; transmission?: string };
  location?: { city?: string };
  tracking?: { firstRegistration?: string; mileage?: string };
};

/** Only car fields are read. Sellers' names, phone numbers and streets are left behind. */
function toRow(l: Listing): CarRow | null {
  const { f, g } = { f: normalize(l.vehicle?.fuel ?? "").f, g: normalize(l.vehicle?.transmission ?? "").g };
  const y = Number(l.tracking?.firstRegistration?.match(/\d{4}$/)?.[0]);
  const km = Number(l.tracking?.mileage || NaN);
  const p = l.price?.priceRaw;
  const img = l.images?.[0];
  // Every row has all 13 fields. A listing that lacks one is skipped, never filled with a guess.
  if (!l.id || !l.url?.startsWith("/") || !l.vehicle?.make || !p || !y || !Number.isFinite(km) || !f || !g || !img || !l.location?.city) return null;
  // Sellers write long, decorated titles: drop the decoration and cut at a whole word.
  const version = l.vehicle.modelVersionInput?.replace(/[*|/_#]+/g, " ").replace(/\s+/g, " ").trim().replace(/^(.{0,40})(\s.*)?$/, "$1");
  return {
    id: l.id, src: "as24",
    t: [y, l.vehicle.make, l.vehicle.model, version].filter(Boolean).join(" "),
    p, cur: "EUR", eur: p, y, km, f, g,
    city: l.location.city,
    img: img.replace(/\/\d+x\d+\.webp$/, "/480x360.webp"),
    u: HOST + l.url,
  };
}

export function parsePage(html: string): Page {
  const json = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
  const props = json ? JSON.parse(json).props?.pageProps : null;
  if (!Array.isArray(props?.listings)) throw new Error("autoscout24.de: the page has no listing data");
  return {
    total: Number(props.numberOfResults) || 0,
    fetchedAt: new Date().toISOString(),
    rows: (props.listings as Listing[]).map(toRow).filter((r) => r !== null),
  };
}

let pausedUntil = 0;

async function load(path: string): Promise<Page> {
  if (Date.now() < pausedUntil) throw new Error("autoscout24.de: paused after a refusal");
  const res = await fetch(HOST + path, {
    headers: { "User-Agent": AGENT, Accept: "text/html", "Accept-Language": "de-DE,de;q=0.9" },
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });
  // The site does not know this make or model, so there are no cars to show.
  if (res.status === 404) return { total: 0, fetchedAt: new Date().toISOString(), rows: [] };
  if (res.status === 403 || res.status === 429) pausedUntil = Date.now() + CACHE_SECONDS * 1000;
  if (!res.ok) throw new Error(`autoscout24.de answered ${res.status}`);
  return parsePage(await res.text());
}

/** Kept for ten minutes and shared by all visitors. If a refresh fails, the last good answer stays. */
const cached = unstable_cache(load, ["autoscout24-de-v1"], { revalidate: CACHE_SECONDS });

export async function searchAutoScout24(q: Query): Promise<Page & { pages: number }> {
  const page = q.page ?? 1, limit = q.limit ?? PER_PAGE;
  const empty = { total: 0, pages: 0, fetchedAt: new Date().toISOString(), rows: [] };
  if ((q.make && !slug.test(q.make)) || (q.model && !slug.test(q.model)) || (q.fuel && !fuels[q.fuel])) return empty;

  // Without a make only the first page is open to us, because /lst?... is closed in robots.txt.
  if (!q.make) {
    const first = await cached("/lst");
    const rows = q.fuel ? first.rows.filter((r) => r.f === q.fuel) : first.rows;
    return { ...first, total: q.fuel ? rows.length : first.total, pages: Math.ceil(rows.length / limit), rows: rows.slice((page - 1) * limit, page * limit) };
  }

  const base = `/lst/${q.make}${q.model ? `/${models[q.model] ?? q.model}` : ""}`;
  const start = (page - 1) * limit;
  const from = Math.floor(start / PER_PAGE) + 1;
  const to = Math.min(MAX_PAGES, Math.floor((start + limit - 1) / PER_PAGE) + 1);
  const rows: CarRow[] = [];
  let info: Page | null = null;
  for (let n = from; n <= to; n++) {
    const query = new URLSearchParams({ ...(q.fuel && { fuel: fuels[q.fuel] }), ...(n > 1 && { page: String(n) }) }).toString();
    const part: Page = await cached(base + (query ? `?${query}` : ""));
    info ??= part;
    const offset = (n - 1) * PER_PAGE;
    rows.push(...part.rows.slice(Math.max(0, start - offset), Math.max(0, start + limit - offset)));
    if (n * PER_PAGE >= part.total) break;
  }
  if (!info) return empty;
  return { ...info, pages: Math.ceil(Math.min(info.total, MAX_PAGES * PER_PAGE) / limit), rows };
}
