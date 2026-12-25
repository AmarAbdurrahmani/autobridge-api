/*
 * GSA Auctions: the US government's sale of its own vehicles. https://gsa.github.io/auctions_api/
 * Their conditions: do not look affiliated with GSA, no logo, no bid button, bidding only on gsaauctions.gov.
 * The price is the highest bid so far, not a fixed price, so every title says so.
 *
 * No imports here: scripts/fetch-real-feeds.mjs uses this file outside Next.js.
 */
type Lot = Partial<Record<"saleNo" | "lotNo" | "itemName" | "lotInfo" | "auctionStatus" | "aucEndDt" | "propertyCity" | "propertyState" | "imageURL" | "itemDescURL", string | null>> & { highBidAmount?: string | number | null };
export type GsaVehicle = { id: string; make: string; model: string; variant: string; year: string; miles: string; price: number; currency: string; fuel: string; gearbox: string; city: string; photo: string; link: string };

export const GSA_SOURCE = "gsaauctions.gov";
const HOURS_LIVE = 24;
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const nice = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()) : s);
const vehicle = /^\D*(19|20)\d\d\b/;
const heavy = /dump|\bbus\b|trailer|tractor|ambulance|fork ?lift|motorcycle|boat|crane|chassis|loader|utility truck|box truck|stake|\bF-?\s?([5-9]\d0|\d{4})\b|\bACL\b|freightliner|kenworth|peterbilt|international|\bmack\b/i;
const wreck = /salvage|scrap|for parts|parts only|not operable|not operational|non-?operational|vehicle is inoperable|does not (run|start)|will not start|not run/i;

/** Asks GSA for all open lots. */
export async function gsaLots(key: string): Promise<Lot[]> {
  const res = await fetch("https://api.gsa.gov/assets/gsaauctions/v2/auctions?format=JSON", {
    cache: "no-store", headers: { "User-Agent": "AutoBridgeAPI/1.0", "X-Api-Key": key }, signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`GSA answered ${res.status}`);
  const lots = ((await res.json()) as { Results?: Lot[] }).Results;
  if (!Array.isArray(lots)) throw new Error("GSA sent no list");
  return lots;
}

/** Picks the cars and pickups that run, have a bid and stay open for another day. */
export function gsaVehicles(lots: Lot[]) {
  const left: Record<string, number> = {}, rows: GsaVehicle[] = [], drop = (why: string) => { left[why] = (left[why] ?? 0) + 1; };
  for (const lot of lots) {
    const name = lot.itemName ?? "", html = lot.lotInfo ?? "", bid = Number(lot.highBidAmount);
    if (!vehicle.test(name) || !/Make:/i.test(html)) continue;
    // The description is a list of "Name: value." entries.
    const info = plain(html), fields: Record<string, string> = {};
    for (const [, li] of html.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const [, field, value] = plain(li).match(/^([^:]{2,30}):\s*(.+?)\.?$/) ?? [];
      if (field) fields[field.toLowerCase()] ??= value;
    }
    const get = (pattern: RegExp) => Object.entries(fields).find(([field]) => pattern.test(field))?.[1] ?? "";
    if (!get(/mileage|odometer/) && !/VIN/i.test(info)) continue;
    if (heavy.test(`${name} ${get(/^make$/)} ${get(/^model$/)} ${get(/^body/)}`)) { drop("heavy or special vehicle"); continue; }
    if (wreck.test(info)) { drop("does not run or is sold for parts"); continue; }
    if (new Set(info.match(/\b[A-HJ-NPR-Z0-9]{17}\b/g)).size > 1) { drop("several vehicles in one lot"); continue; }
    if (lot.auctionStatus !== "Active" || !(Date.parse(lot.aucEndDt ?? "") >= Date.now() + HOURS_LIVE * 36e5)) { drop("ends within 24 hours or is not open"); continue; }
    if (!(bid > 0)) { drop("no bid yet, so no price"); continue; }
    rows.push({
      id: `gsa-${lot.saleNo}-${lot.lotNo}`, make: nice(get(/^make$/)), model: nice(get(/^model$/)), variant: "(auction, current bid)", year: get(/^(model )?year$/),
      miles: get(/mileage|odometer/), price: Math.round(bid), currency: "USD", fuel: get(/^fuel/), gearbox: get(/^transmission/),
      city: `${nice((lot.propertyCity ?? "").trim())}, ${(lot.propertyState ?? "").trim()}`, photo: lot.imageURL ?? "", link: lot.itemDescURL ?? "",
    });
  }
  return { rows, left };
}
