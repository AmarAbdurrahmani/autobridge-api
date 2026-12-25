import type { CarRow } from "@/lib/cars";
import { MAX_FEED_ROWS, saveFeed, storedSource } from "@/lib/feed";
import { GSA_SOURCE, gsaLots, gsaVehicles } from "@/lib/gsa";
import { sameText } from "@/lib/keys";
import { makeOf } from "@/lib/makes";
import { normalize } from "@/lib/normalize";
import { photoOpens } from "@/lib/photo";
import { checkRow } from "@/lib/row";
import { hasStore } from "@/lib/store";

export const maxDuration = 60;
const answer = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Dollars for one euro, from the European Central Bank. */
async function dollarRate() {
  const res = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  const rate = Number((await res.text()).match(/currency='USD' rate='([\d.]+)'/)?.[1]);
  if (!res.ok || !(rate > 0)) throw new Error(`the exchange rate could not be read (${res.status})`);
  return rate;
}

/**
 * Vercel calls this on the schedule in vercel.json, with `Authorization: Bearer CRON_SECRET`.
 * It replaces the US listings with the vehicles now open on GSA Auctions. When anything fails,
 * the listings from before stay until their 24 hours are over.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET?.trim() ?? "", key = process.env.GSA_API_KEY?.trim() ?? "";
  if (secret.length < 24) return answer(503, { error: "Set CRON_SECRET (24 characters or more)." });
  if (!sameText(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return answer(401, { error: "Not allowed." });
  if (!key || !hasStore) return answer(503, { error: "Set GSA_API_KEY and the Upstash variables." });

  try {
    // A feed that a US dealer delivered goes first.
    const now = await storedSource("us");
    if (now !== null && now !== GSA_SOURCE) return answer(200, { saved: 0, kept: now });

    const [lots, rate] = await Promise.all([gsaLots(key), dollarRate()]);
    const { rows: found } = gsaVehicles(lots), ids = new Set<string>(), queue: CarRow[] = [];
    for (const v of found) {
      const make = makeOf(v.make), y = Number(v.year.match(/(?<!\d)(19|20)\d{2}(?!\d)/)?.[0]), distance = Number(v.miles.replace(/,/g, "").match(/\d+(\.\d+)?/)?.[0]);
      const row = checkRow({
        id: v.id, src: "gsaauctions-gov", t: make && v.model ? `${y} ${make} ${v.model} ${v.variant}`.slice(0, 160) : "", p: v.price, cur: v.currency, eur: Math.round(v.price / rate),
        y, km: Math.round(distance * (/\bkm\b|kilom/i.test(v.miles) ? 1 : 1.609344)), f: normalize(v.fuel).f, g: normalize(v.gearbox).g, city: v.city, img: v.photo, u: v.link,
      });
      if (!Array.isArray(row) && !ids.has(row.id)) { ids.add(row.id); queue.push(row); }
    }

    // Six photos at a time, so that the server of GSA is not flooded.
    const good = new Set<CarRow>(), order = queue.slice(0, MAX_FEED_ROWS), waiting = [...order];
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let row = waiting.shift(); row; row = waiting.shift()) if (await photoOpens(row.img)) good.add(row);
    }));
    const rows = order.filter((r) => good.has(r));
    if (!rows.length) throw new Error(`none of ${found.length} vehicles could be used`);

    const expiresAt = await saveFeed("us", GSA_SOURCE, rows);
    console.log(`US feed: ${rows.length} of ${found.length} vehicles saved.`);
    return answer(200, { found: found.length, saved: rows.length, expiresAt });
  } catch (err) {
    console.error("US feed was not refreshed:", err instanceof Error ? err.message : err);
    return answer(502, { error: "Not refreshed. The listings from before were kept." });
  }
}
