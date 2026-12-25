import { byCc, markets, type Market } from "./markets";

/** The 13 fields every row has, in every market. */
export type CarRow = {
  id: string; src: string; t: string; p: number; cur: string; eur: number;
  y: number; km: number; f: Fuel; g: Gear; city: string; img: string; u: string;
};
export type Fuel = "petrol" | "diesel" | "hybrid" | "electric";
export type Gear = "automatic" | "manual";
/** live and cached rows are real, sample rows are generated. See lib/scrapers/cars.ts. */
export type Mode = "live" | "cached" | "sample";
export type CarsResponse = {
  cc: string; market: string; source: string; mode: Mode; total: number; pages: number;
  page: number; fetchedAt: string; rows: CarRow[];
};
export type Body = "sedan" | "wagon" | "suv" | "hatch" | "coupe";

type Spec = { make: string; model: string; label: string; body: Body; f: Fuel; eur: number; manual?: boolean };

const s = (make: string, model: string, label: string, body: Body, f: Fuel, eur: number, manual = false): Spec =>
  ({ make, model, label, body, f, eur, manual });

/*
 * SAMPLE CATALOGUE
 * Rows are generated from this list for markets without a real source, and when a
 * source does not answer. Real sources live in lib/scrapers.
 */
const catalogue: Spec[] = [
  s("bmw", "3-series", "BMW 320d Touring", "wagon", "diesel", 41000),
  s("mercedes-benz", "c-class", "MERCEDES-BENZ C 220 d", "sedan", "diesel", 46000),
  s("audi", "a4", "AUDI A4 Avant 40 TDI", "wagon", "diesel", 42000),
  s("volkswagen", "golf", "VW Golf 1.5 TSI", "hatch", "petrol", 27000, true),
  s("porsche", "taycan", "PORSCHE Taycan 4S", "coupe", "electric", 98000),
  s("tesla", "model-3", "TESLA Model 3 Long Range", "sedan", "electric", 44000),
  s("hyundai", "tucson", "HYUNDAI Tucson 1.6 HEV", "suv", "hybrid", 35000),
  s("bmw", "ix3", "BMW iX3 50 xDrive", "suv", "electric", 72000),
  s("mercedes-benz", "e-class", "MERCEDES-BENZ E 300 e", "sedan", "hybrid", 66000),
  s("audi", "q5", "AUDI Q5 45 TFSI", "suv", "petrol", 58000),
  s("volkswagen", "tiguan", "VW Tiguan 2.0 TDI", "suv", "diesel", 39000),
  s("porsche", "911", "PORSCHE 911 Carrera", "coupe", "petrol", 128000),
  s("tesla", "model-y", "TESLA Model Y", "suv", "electric", 47000),
  s("hyundai", "ioniq-5", "HYUNDAI IONIQ 5", "suv", "electric", 45000),
  s("bmw", "5-series", "BMW 530e", "sedan", "hybrid", 63000),
  s("mercedes-benz", "gle", "MERCEDES-BENZ GLE 350 d", "suv", "diesel", 84000),
  s("audi", "rs6", "AUDI RS6 Avant", "wagon", "petrol", 131000),
  s("volkswagen", "id4", "VW ID.4 Pro", "suv", "electric", 41000),
  s("porsche", "cayenne", "PORSCHE Cayenne E-Hybrid", "suv", "hybrid", 104000),
  s("hyundai", "i30", "HYUNDAI i30 1.0 T-GDi", "hatch", "petrol", 21000, true),
  s("bmw", "m4", "BMW M4 Competition", "coupe", "petrol", 96000),
  s("audi", "a3", "AUDI A3 Sportback 35 TFSI", "hatch", "petrol", 33000),
  s("toyota", "rav4", "TOYOTA RAV4 2.5 Hybrid", "suv", "hybrid", 41000),
  s("skoda", "octavia", "ŠKODA Octavia Combi 2.0 TDI", "wagon", "diesel", 31000, true),
  s("renault", "clio", "RENAULT Clio TCe 90", "hatch", "petrol", 18000, true),
  s("peugeot", "3008", "PEUGEOT 3008 BlueHDi", "suv", "diesel", 34000),
  s("fiat", "500", "FIAT 500e", "hatch", "electric", 24000),
  s("volvo", "xc60", "VOLVO XC60 B5", "suv", "hybrid", 56000),
  s("kia", "sportage", "KIA Sportage 1.6 T-GDi", "suv", "petrol", 32000),
  s("kia", "k5", "KIA K5 2.0", "sedan", "petrol", 27000),
  s("genesis", "g80", "GENESIS G80 2.5T", "sedan", "petrol", 57000),
];

/** Makes that turn up more often in a given market. */
const local: Record<string, string[]> = {
  kr: ["hyundai", "kia", "genesis"], fr: ["renault", "peugeot"], it: ["fiat"],
  se: ["volvo"], cz: ["skoda"], de: ["volkswagen", "bmw", "audi"],
};

/** Units of each currency per 1 EUR. Fixed sample rates. */
export const rates: Record<string, number> = {
  EUR: 1, CHF: 0.94, USD: 1.16, GBP: 0.87, CAD: 1.62, KRW: 1700, PLN: 4.25,
  CZK: 24.3, DKK: 7.46, SEK: 10.9, BAM: 1.956,
};

/** Small deterministic hash: the same request always answers with the same cars. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

const colours = 8;

function buildRow(market: Market, specIndex: number, i: number, origin: string): CarRow {
  const spec = catalogue[specIndex];
  const r = (k: string) => hash(`${market.cc}:${specIndex}:${i}:${k}`) / 4294967296;
  const age = Math.floor(r("age") ** 1.5 * 8);
  const y = 2026 - age;
  const km = age === 0 ? 10 + Math.floor(r("km") * 60) * 50 : Math.round((age * (9000 + r("km") * 13000)) / 100) * 100;
  const eurRaw = spec.eur * 0.87 ** age * (0.92 + r("price") * 0.18);
  const step = market.cur === "KRW" ? 100_000 : 10;
  const p = Math.round((eurRaw * rates[market.cur]) / step) * step;
  const offset = hash(market.cc) % 400_000;
  return {
    id: `${specIndex + 10}${String(offset + i).padStart(6, "0")}`,
    src: market.src,
    t: `${y} ${spec.label}`,
    p,
    cur: market.cur,
    eur: Math.round(p / rates[market.cur]),
    y,
    km,
    f: spec.f,
    g: spec.manual && r("gear") < 0.6 ? "manual" : "automatic",
    city: market.cities[Math.floor(r("city") * market.cities.length)],
    img: `${origin}/cars/${spec.body}-${Math.floor(r("colour") * colours)}.svg`,
    u: `https://www.${market.domain}/`,
  };
}

export type Query = { make?: string; model?: string; fuel?: string; page?: number; limit?: number };

function weighted(cc: string) {
  return catalogue.flatMap((c, i) => (local[cc]?.includes(c.make) ? [i, i, i, i] : [i]));
}

export function searchCars(cc: string, q: Query, origin: string): CarsResponse | null {
  const market = byCc.get(cc);
  if (!market) return null;
  const page = q.page ?? 1;
  const limit = q.limit ?? 20;
  const all = weighted(cc);
  const pool = all.filter((i) => {
    const c = catalogue[i];
    return (!q.make || c.make === q.make) && (!q.model || c.model === q.model) && (!q.fuel || c.f === q.fuel);
  });
  const total = Math.round((market.total * pool.length) / all.length);
  const start = (page - 1) * limit;
  const count = Math.max(0, Math.min(limit, total - start));
  const rows = Array.from({ length: count }, (_, n) => {
    const i = start + n;
    // Walk the pool in blocks with a shifted start, so neighbouring rows are different cars.
    const block = Math.floor(i / pool.length);
    const at = (i * 7 + hash(`${cc}:${block}`)) % pool.length;
    return buildRow(market, pool[pool.length % 7 === 0 ? (i + block) % pool.length : at], i, origin);
  });
  return {
    cc, market: market.name, source: market.domain, mode: "sample", total,
    pages: Math.ceil(total / limit), page, fetchedAt: new Date().toISOString(), rows,
  };
}

export function searchAll(q: Query, origin: string) {
  const page = q.page ?? 1;
  const limit = q.limit ?? 20;
  const per = Math.max(1, Math.ceil(limit / 5));
  const picked = markets.slice(((page - 1) * 5) % markets.length).concat(markets).slice(0, 5);
  const parts = picked.map((x) => searchCars(x.cc, { ...q, page, limit: per }, origin)!);
  const rows = Array.from({ length: per }, (_, i) =>
    parts.flatMap((part) => (part.rows[i] ? [{ cc: part.cc, ...part.rows[i] }] : [])),
  ).flat().slice(0, limit);
  const total = markets.reduce((sum, x) => sum + searchCars(x.cc, { ...q, page: 1, limit: 1 }, origin)!.total, 0);
  return { cc: "all", market: "All markets", source: "all", mode: "sample" as Mode, total, pages: Math.ceil(total / limit), page, fetchedAt: new Date().toISOString(), rows };
}

export function getListing(cc: string, id: string, origin: string): CarRow | null {
  const market = byCc.get(cc);
  if (!market || !/^\d{8}$/.test(id)) return null;
  const spec = Number(id.slice(0, 2)) - 10;
  const i = Number(id.slice(2)) - (hash(cc) % 400_000);
  if (!catalogue[spec] || i < 0 || i >= market.total) return null;
  return buildRow(market, spec, i, origin);
}

const title = (slug: string) =>
  ({ bmw: "BMW", "mercedes-benz": "Mercedes-Benz", volkswagen: "Volkswagen", skoda: "Škoda" })[slug] ??
  slug[0].toUpperCase() + slug.slice(1);

export function listMakes(cc: string) {
  return [...new Set(catalogue.map((c) => c.make))]
    .map((make) => ({ make, name: title(make), total: searchCars(cc, { make, limit: 1 }, "")!.total }))
    .sort((a, b) => b.total - a.total);
}

export function listModels(cc: string, make: string) {
  return catalogue
    .filter((c) => c.make === make)
    .map((c) => ({ model: c.model, name: c.label, total: searchCars(cc, { make, model: c.model, limit: 1 }, "")!.total }));
}
