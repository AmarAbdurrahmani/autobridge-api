import { unstable_cache } from "next/cache";
import type { CarRow, Named, Query } from "../cars";
import { normalize } from "../normalize";

/*
 * Real listings from the public search pages of AutoScout24.
 *
 * The request says who we are and stays inside each site's robots.txt: search pages under
 * /lst/<make> are open, while /lst?..., the detail pages and the JSON endpoints are not.
 * A 403 or 429 means stop, so that site is then left alone for ten minutes.
 *
 * autoscout24.ch is not here on purpose: it is a separate site and answers with a bot check.
 */
const lists: Record<string, string> = {
  de: "https://www.autoscout24.de/lst",
  it: "https://www.autoscout24.it/lst",
  fr: "https://www.autoscout24.fr/lst",
  at: "https://www.autoscout24.at/lst",
  be: "https://www.autoscout24.be/nl/lst",
  nl: "https://www.autoscout24.nl/lst",
  es: "https://www.autoscout24.es/lst",
  lu: "https://www.autoscout24.lu/lst",
};
export const autoScout24Markets = Object.keys(lists);

const AGENT = "AutoBridgeAPI/1.0";
export const CACHE_SECONDS = 600;
const PER_PAGE = 20;
const MAX_PAGES = 200;

/** Every AutoScout24 site understands the German model names and redirects to its own. */
const models: Record<string, string> = { "3-series": "3er", "5-series": "5er", "c-class": "c-klasse", "e-class": "e-klasse" };
const fuels: Record<string, string> = { petrol: "B", diesel: "D", electric: "E", hybrid: "2,3" };
const slug = /^[a-z0-9][a-z0-9-]{0,39}$/;

type Page = { total: number; fetchedAt: string; rows: CarRow[]; makes: Named[]; models: Named[] };
/** `reach` is how many listings can be paged through, which can be less than `total`. */
export type Found = { total: number; reach: number; fetchedAt: string; rows: CarRow[] };
type Listing = {
  id?: string; url?: string; images?: string[];
  price?: { priceRaw?: number };
  vehicle?: { make?: string; model?: string; modelVersionInput?: string | null; fuel?: string; transmission?: string };
  location?: { city?: string };
  tracking?: { firstRegistration?: string; mileage?: string };
};

/** Only car fields are read. Sellers' names, phone numbers and streets are left behind. */
function toRow(l: Listing, origin: string): CarRow | null {
  const f = normalize(l.vehicle?.fuel ?? "").f, g = normalize(l.vehicle?.transmission ?? "").g;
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
    u: origin + l.url,
  };
}

function named(labels: unknown[]): Named[] {
  const list = new Map<string, string>();
  for (const label of labels) {
    const name = String(label);
    const s = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (slug.test(s) && !list.has(s)) list.set(s, name);
  }
  return [...list].map(([s, name]) => ({ slug: s, name })).sort((a, b) => a.name.localeCompare(b.name));
}

function parsePage(html: string, origin: string): Page {
  const json = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
  const props = json ? JSON.parse(json).props?.pageProps : null;
  if (!Array.isArray(props?.listings)) throw new Error("the page has no listing data");
  const tax = props.taxonomy ?? {};
  const labels = (group: unknown) => Object.values((group ?? {}) as Record<string, { label: string }[]>).flat().map((x) => x.label);
  return {
    total: Number(props.numberOfResults) || 0,
    fetchedAt: new Date().toISOString(),
    rows: (props.listings as Listing[]).map((l) => toRow(l, origin)).filter((r) => r !== null),
    makes: named(((tax.makesSorted ?? []) as { label: string }[]).map((x) => x.label)),
    models: named([...labels(tax.modelGroups), ...labels(tax.models)]),
  };
}

const pausedUntil = new Map<string, number>();

async function load(url: string): Promise<Page> {
  const { origin, host } = new URL(url);
  if (Date.now() < (pausedUntil.get(host) ?? 0)) throw new Error(`${host}: paused after a refusal`);
  const res = await fetch(url, {
    headers: { "User-Agent": AGENT, Accept: "text/html" },
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });
  // The site does not know this make or model, so there are no cars to show.
  if (res.status === 404) return { total: 0, fetchedAt: new Date().toISOString(), rows: [], makes: [], models: [] };
  if (res.status === 403 || res.status === 429) pausedUntil.set(host, Date.now() + CACHE_SECONDS * 1000);
  if (!res.ok) throw new Error(`${host} answered ${res.status}`);
  return parsePage(await res.text(), origin);
}

/** Kept for ten minutes and shared by all visitors. If a refresh fails, the last good answer stays. */
const cached = unstable_cache(load, ["autoscout24-v2"], { revalidate: CACHE_SECONDS });

/** `count` listings from position `start`. */
export async function searchAutoScout24(cc: string, q: Query, start: number, count: number): Promise<Found> {
  const none = { total: 0, reach: 0, fetchedAt: new Date().toISOString(), rows: [] };
  if ((q.make && !slug.test(q.make)) || (q.model && !slug.test(q.model)) || (q.fuel && !fuels[q.fuel])) return none;

  // Without a make only the first page is open to us, because /lst?... is closed in robots.txt.
  if (!q.make) {
    const first = await cached(lists[cc]);
    const rows = q.fuel ? first.rows.filter((r) => r.f === q.fuel) : first.rows;
    return { total: q.fuel ? rows.length : first.total, reach: rows.length, fetchedAt: first.fetchedAt, rows: rows.slice(start, start + count) };
  }

  const base = `${lists[cc]}/${q.make}${q.model ? `/${models[q.model] ?? q.model}` : ""}`;
  const last = Math.min(MAX_PAGES, Math.floor((start + count - 1) / PER_PAGE) + 1);
  const rows: CarRow[] = [];
  let info: Page | null = null;
  for (let n = Math.floor(start / PER_PAGE) + 1; n <= last; n++) {
    const query = new URLSearchParams({ ...(q.fuel && { fuel: fuels[q.fuel] }), ...(n > 1 && { page: String(n) }) }).toString();
    const part: Page = await cached(base + (query ? `?${query}` : ""));
    info ??= part;
    const offset = (n - 1) * PER_PAGE;
    rows.push(...part.rows.slice(Math.max(0, start - offset), Math.max(0, start + count - offset)));
    if (n * PER_PAGE >= part.total) break;
  }
  return info ? { total: info.total, reach: Math.min(info.total, MAX_PAGES * PER_PAGE), fetchedAt: info.fetchedAt, rows } : none;
}

export const autoScout24Makes = async (cc: string) => (await cached(lists[cc])).makes;
export const autoScout24Models = async (cc: string, make: string) => (slug.test(make) ? (await cached(`${lists[cc]}/${make}`)).models : []);
