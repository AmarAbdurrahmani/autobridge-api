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

process.removeAllListeners("warning");
const { gsaLots, gsaVehicles } = await import("../lib/gsa.ts");

async function gsa() {
  let key = process.env.GSA_API_KEY;
  try { key ??= readFileSync(".env.local", "utf8").match(/^GSA_API_KEY="?([^"\r\n]+)/m)?.[1]; } catch {}
  // DEMO_KEY is meant for trying the API. For daily use, get a free key at https://api.data.gov/signup/.
  const { rows, left } = gsaVehicles(await gsaLots(key ?? "DEMO_KEY"));
  return { rows: rows.map(({ miles, ...r }) => ({ ...r, "km (miles)": miles })), left };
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
