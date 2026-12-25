/*
 * Turns a dealer's CSV export into a partner feed.
 *
 *   node scripts/import-csv.mjs feeds/dealer.csv xk            shows the result, sends nothing
 *   node scripts/import-csv.mjs feeds/dealer.csv xk --send     publishes it for 24 hours
 *
 * Needs Node.js 22.18 or newer. See README.md, "Import a CSV file".
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { currencyIn, decode, findColumns, kilometres, latin, number, parseCsv, words } from "./dealer-file.mjs";

const MAX = 500;
const stop = (message) => { console.error(`\n${message}`); process.exit(1); };

// Node.js reads the TypeScript files directly. Its note about the module type says nothing about the CSV.
process.removeAllListeners("warning");
const [{ byCc }, { normalize }, { checkRow }] = await Promise.all(["markets", "normalize", "row"].map((f) => import(`../lib/${f}.ts`)))
  .catch((err) => stop(err.code === "ERR_UNKNOWN_FILE_EXTENSION" ? "Node.js 22.18 or newer is required: https://nodejs.org" : err.message));

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      send: { type: "boolean" }, source: { type: "string" }, city: { type: "string" }, link: { type: "string" },
      cur: { type: "string" }, map: { type: "string", multiple: true }, to: { type: "string" },
    },
  });
} catch (err) { stop(err.message); }
const { values: opt, positionals: [file, code] } = args;
const market = byCc.get(code?.toLowerCase() ?? "");
if (!file || !market) stop("Use: node scripts/import-csv.mjs <file.csv> <country code> [--send] [--source \"Dealer name\"] [--city Name] [--link https://...] [--cur EUR] [--map field=Column]");

// ---- Reading the file

let bytes;
try { bytes = readFileSync(file); } catch { stop(`The file ${file} was not found.`); }
let header, lines, columns, taken;
try {
  ({ header, lines } = parseCsv(decode(bytes, market.cc)));
  ({ columns, taken } = findColumns(header, opt.map));
} catch (err) { stop(err.message); }

// ---- Reading the values

const get = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(String(r.status)); return r; };
const rates = { EUR: 1, BAM: 1.95583 };
let day = "", ecb;
/** Units of a currency for one euro, from the European Central Bank or, for the hryvnia, the National Bank of Ukraine. */
async function rate(cur) {
  if (cur in rates) return rates[cur];
  try {
    if (cur === "UAH") rates.UAH = (await (await get("https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=EUR&json")).json())[0].rate;
    else {
      ecb ??= await (await get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml")).text();
      day = ecb.match(/time='([\d-]+)'/)?.[1] ?? "";
      for (const [, name, value] of ecb.matchAll(/currency='([A-Z]{3})' rate='([\d.]+)'/g)) rates[name] = Number(value);
    }
  } catch { stop("The exchange rates could not be read. Try again later, or add a column \"EUR\" with the price in euros."); }
  return (rates[cur] ??= NaN);
}

const slug = (s) => words(s).replace(/ /g, "-").slice(0, 20).replace(/-$/, "");
const reasons = {
  t: "no title or make and model", p: "no price", cur: "the currency is not a 3-letter code", eur: "no euro price and no rate for this currency",
  y: "no year with 4 digits", km: "no mileage", f: "fuel missing or not recognised", g: "gearbox missing or not recognised",
  city: "no city (add --city Name if it is the same for all)", img: "no https link to a photo", u: "no https link to the advert (add --link https://... for a page that shows all cars)",
};
const good = [], bad = [], ids = new Set();
for (const [i, cells] of lines.entries()) {
  if (cells.every((c) => !c)) continue;
  const v = (field) => { const s = cells[columns[field]] ?? ""; return field === "make" ? latin[s] ?? s : s; };
  const y = Number(v("y").match(/(?<!\d)(19|20)\d{2}(?!\d)/)?.[0]);
  let t = v("t") || (v("make") && v("model") ? [v("make"), v("model"), v("variant")].filter(Boolean).join(" ") : "");
  // ?make= searches the title, so the make has to be in it.
  if (t && v("make") && !` ${words(t)} `.includes(` ${words(v("make"))} `)) t = `${v("make")} ${t}`;
  if (t && y && !t.includes(String(y))) t = `${y} ${t}`;
  const p = number(v("p"));
  const cur = (v("cur").toUpperCase() || currencyIn(v("p")) || currencyIn(header[columns.p] ?? "") || opt.cur || market.cur).toUpperCase();
  const eur = v("eur") ? number(v("eur")) : p > 0 ? Math.round(p / (await rate(cur))) : NaN;
  const u = v("u") || opt.link || "", img = v("img").match(/https:\/\/[^\s;|"]+?(?=,\s*https?:|[\s;|"]|$)/)?.[0] ?? "";
  const row = {
    id: v("id") || createHash("sha1").update([t, v("km"), v("p"), img, u].join("|")).digest("hex").slice(0, 12),
    src: slug(opt.source ?? "") || (URL.canParse(u) ? slug(new URL(u).hostname.replace(/^www\./, "")) : "partner") || "partner",
    t: t.slice(0, 160), p, cur, eur, y,
    km: kilometres(cells, columns, header, market.cc),
    f: /^el\.?$/i.test(v("f")) ? "electric" : normalize(v("f")).f, g: normalize(v("g")).g,
    city: v("city") || opt.city || "", img, u,
  };
  const checked = checkRow(row);
  const why = Array.isArray(checked) ? checked.filter((f) => f !== "eur" || p > 0).map((f) => (f === "f" || f === "g" ? `${reasons[f]}${v(f) ? `: "${v(f)}"` : ""}` : reasons[f] ?? `wrong ${f}`)) : ids.has(row.id) ? [`the id ${row.id} is used twice`] : [];
  if (why.length) bad.push(`  row ${i + 2}${t ? ` (${t.slice(0, 40)})` : ""}: ${why.join("; ")}`);
  else { ids.add(row.id); good.push(checked); }
}

// ---- Showing the result

const labels = { id: "id", t: "title", make: "make", model: "model", variant: "variant", p: "price", cur: "currency", eur: "price in euros", y: "year", km: "km", miles: "miles (turned into km)", f: "fuel", g: "gearbox", city: "city", img: "photo", u: "link" };
console.log(`\n${market.name} · ${good.length + bad.length} rows in the file\n\nColumns:`);
for (const [field, label] of Object.entries(labels)) if (field in columns) console.log(`  ${label.padEnd(24)} ${header[columns[field]]}`);
const unused = header.filter((h, i) => h && !taken.has(i));
if (unused.length) console.log(`  ${"not used".padEnd(24)} ${unused.join(", ")}`);
if (day) console.log(`\nExchange rates: European Central Bank, ${day}`);
if (good.length) {
  console.log("\nFirst rows:");
  for (const r of good.slice(0, 3)) console.log(`  ${r.t} | ${r.p} ${r.cur}${r.cur === "EUR" ? "" : ` = ${r.eur} EUR`} | ${r.km} km | ${r.f} | ${r.g} | ${r.city}`);
}
if (bad.length) console.log(`\n${bad.length} rows are left out:\n${bad.slice(0, 20).join("\n")}${bad.length > 20 ? `\n  and ${bad.length - 20} more` : ""}`);
if (!good.length) stop("No row can be used, so nothing was sent. If a column was not found, name it, for example --map price=Cmimi.".replace("price=", "p="));
if (good.length > MAX) console.log(`\nA market takes ${MAX} listings. Only the first ${MAX} are used.`);
const rows = good.slice(0, MAX);
if (!opt.send) {
  console.log(`\n${rows.length} listings are ready. Nothing was sent. Check the rows above, then run the same command with --send.`);
  process.exit(0);
}

// ---- Sending it

const base = opt.to ?? "https://autobridge-api.vercel.app";
if (!/^https:\/\/|^http:\/\/localhost(:\d+)?\/?$/.test(base)) stop("--to must be an https address.");
let secret = process.env.ADMIN_INGEST_SECRET;
try { secret ??= readFileSync(new URL("../.env.local", import.meta.url), "utf8").match(/^ADMIN_INGEST_SECRET="?([^"\r\n]+)/m)?.[1]; } catch {}
if (!secret) stop("ADMIN_INGEST_SECRET is not in .env.local.");
try {
  const res = await fetch(new URL("/api/v1/ingest", base), {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(30000),
    headers: { "Content-Type": "application/json", "x-admin-secret": secret },
    body: JSON.stringify({ cc: market.cc, rows, ...(opt.source && { source: opt.source }) }),
  });
  const body = await res.json();
  if (!res.ok) stop(`Not saved (${res.status}): ${body.error?.message ?? "unknown error"} ${body.error?.problems ? JSON.stringify(body.error.problems) : ""}`);
  console.log(`\nPublished: ${body.saved} listings. ${market.name} is LIVE until ${new Date(body.expiresAt).toLocaleString()}.`);
} catch (err) { stop(`Not sent: ${err.message}`); }
