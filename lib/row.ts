import type { CarRow } from "./cars";

// No other imports here: scripts/import-csv.mjs uses this file outside Next.js.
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
