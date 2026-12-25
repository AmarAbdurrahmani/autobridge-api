/*
 * Fetches real listings from sources that document public reuse, into feeds/real-<cc>.csv. Sends nothing.
 *
 *   node scripts/fetch-real-feeds.mjs
 *
 * us  GSA Auctions, the US government's sale of its own vehicles. https://gsa.github.io/auctions_api/
 *     Their conditions: do not look affiliated with GSA, no logo, no bid button, bidding only on gsaauctions.gov.
 *     The price is the highest bid so far, not a fixed price, so every title says so.
 *
 * Looked at and left out: Prozorro.Sale in Ukraine (robots.txt closes it to everyone except Google) and GCSurplus in
 * Canada (commercial reuse needs permission). For the other countries, put files from dealers into feeds/ instead.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const HOURS_LIVE = 24;
const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const nice = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()) : s);
const vehicle = /^\D*(19|20)\d\d\b/;
const heavy = /dump|\bbus\b|trailer|tractor|ambulance|fork ?lift|motorcycle|boat|crane|chassis|loader|utility truck|box truck|stake|\bF-?\s?([5-9]\d0|\d{4})\b|\bACL\b|freightliner|kenworth|peterbilt|international|\bmack\b/i;
const wreck = /salvage|scrap|for parts|parts only|not operable|not operational|non-?operational|vehicle is inoperable|does not (run|start)|will not start|not run/i;

async function gsa() {
  let key = process.env.GSA_API_KEY;
  try { key ??= readFileSync(".env.local", "utf8").match(/^GSA_API_KEY="?([^"\r\n]+)/m)?.[1]; } catch {}
  // DEMO_KEY is meant for trying the API. For daily use, get a free key at https://api.data.gov/signup/.
  const res = await fetch("https://api.gsa.gov/assets/gsaauctions/v2/auctions?format=JSON", {
    headers: { "User-Agent": "AutoBridgeAPI/1.0", "X-Api-Key": key ?? "DEMO_KEY" }, signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`GSA answered ${res.status}`);
  const left = {}, rows = [], drop = (why) => { left[why] = (left[why] ?? 0) + 1; };
  for (const lot of (await res.json()).Results) {
    if (!vehicle.test(lot.itemName ?? "") || !/Make:/i.test(lot.lotInfo ?? "")) continue;
    // The description is a list of "Name: value." entries.
    const info = plain(lot.lotInfo), fields = {};
    for (const [, li] of lot.lotInfo.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const [, name, value] = plain(li).match(/^([^:]{2,30}):\s*(.+?)\.?$/) ?? [];
      if (name) fields[name.toLowerCase()] ??= value;
    }
    const get = (pattern) => Object.entries(fields).find(([name]) => pattern.test(name))?.[1] ?? "";
    if (!get(/mileage|odometer/)) { if (!/VIN/i.test(info)) continue; }
    if (heavy.test(`${lot.itemName} ${get(/^make$/)} ${get(/^model$/)} ${get(/^body/)}`)) { drop("heavy or special vehicle"); continue; }
    if (wreck.test(info)) { drop("does not run or is sold for parts"); continue; }
    if (new Set(info.match(/\b[A-HJ-NPR-Z0-9]{17}\b/g)).size > 1) { drop("several vehicles in one lot"); continue; }
    if (lot.auctionStatus !== "Active" || Date.parse(lot.aucEndDt) < Date.now() + HOURS_LIVE * 36e5) { drop("ends within 24 hours or is not open"); continue; }
    if (!(Number(lot.highBidAmount) > 0)) { drop("no bid yet, so no price"); continue; }
    rows.push({
      id: `gsa-${lot.saleNo}-${lot.lotNo}`, make: nice(get(/^make$/)), model: nice(get(/^model$/)), variant: "(auction, current bid)", year: get(/^(model )?year$/),
      "km (miles)": get(/mileage|odometer/), price: Math.round(Number(lot.highBidAmount)), currency: "USD", fuel: get(/^fuel/), gearbox: get(/^transmission/),
      city: `${nice((lot.propertyCity ?? "").trim())}, ${(lot.propertyState ?? "").trim()}`, photo: lot.imageURL ?? "", link: lot.itemDescURL ?? "",
    });
  }
  return { rows, left };
}

const sources = { us: ["GSA Auctions", gsa] };
const cell = (v) => (/[;"\r\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v);
mkdirSync("feeds", { recursive: true });
let failed = false;
for (const [cc, [name, load]] of Object.entries(sources)) {
  const file = `feeds/real-${cc}.csv`;
  try {
    const { rows, left } = await load();
    // An older file could hold auctions that have ended.
    rmSync(file, { force: true });
    if (rows.length) writeFileSync(file, `\uFEFF${[Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.map(cell).join(";")).join("\r\n")}\r\n`);
    console.log(`${cc}  ${name}: ${rows.length} vehicles${rows.length ? ` in ${file}` : ""}`);
    for (const [why, n] of Object.entries(left)) console.log(`    left out: ${n}x ${why}`);
  } catch (err) { failed = true; console.error(`${cc}  ${name}: ${err.message}. The file from before was kept.`); }
}
console.log("Next: node scripts/map-dealer-feeds.mjs");
if (failed) process.exitCode = 1;
