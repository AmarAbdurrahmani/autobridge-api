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

const oldEncodings = { ba: 1250, hr: 1250, si: 1250, cz: 1250, hu: 1250, pl: 1250, ro: 1250, mk: 1251, bg: 1251, ua: 1251, gr: 1253, tr: 1254 };
function decode(bytes) {
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) stop("This is an Excel file. Open it in Excel and choose File, Save As, \"CSV UTF-8\".");
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch {}
  const name = { kr: "euc-kr", cn: "gbk" }[market.cc] ?? `windows-${oldEncodings[market.cc] ?? 1252}`;
  return new TextDecoder(name).decode(bytes);
}

function parse(text, separator) {
  const rows = [[]];
  let cell = "", quoted = false;
  const endCell = () => { rows.at(-1).push(cell.normalize("NFC").trim()); cell = ""; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += c; i++; } else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === separator) endCell();
    else if (c === "\n") { endCell(); rows.push([]); }
    else cell += c;
  }
  endCell();
  return rows;
}

let bytes;
try { bytes = readFileSync(file); } catch { stop(`The file ${file} was not found.`); }
// Excel sometimes writes the separator into the first line.
const text = decode(bytes).replace(/^\uFEFF/, "").replace(/^sep=.\r?\n/i, "");
const firstLine = text.split("\n", 1)[0];
const separator = [";", "\t", ",", "|"].reduce((best, s) => (firstLine.split(s).length > firstLine.split(best).length ? s : best));
const [header, ...lines] = parse(text, separator);

// ---- Finding the columns

const words = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const names = {
  id: "id|stock number|stock no|stock|vehicle id|listing id|ref|reference|fahrzeugnummer|interne nummer|numri|kodi|sifra",
  t: "title|titulli|titel|titre|titolo|titulo|naslov|tytul|baslik|제목|заголовок|name|emri|bezeichnung",
  make: "make|brand|manufacturer|marka|marke|marque|marca|hersteller|merke|marke|znacka|제조사|브랜드|品牌|марка",
  model: "model|modeli|modell|modele|modello|modelo|모델|型号|модел|модель",
  variant: "variant|version|versioni|trim|ausfuhrung|finition|allestimento|versao|등급",
  p: "price|sale price|cmimi|preis|verkaufspreis|prix|prezzo|preco|precio|cena|cijena|fiyat|pris|ar|가격|价格|цена|ціна|τιμη",
  cur: "currency|monedha|valuta|wahrung|devise|moeda|moneda|para birimi|валута|통화",
  eur: "eur|price eur|cmimi eur|price in eur|price in euro|cmimi ne euro|preis eur",
  y: "year|viti|viti i prodhimit|jahr|baujahr|erstzulassung|first registration|annee|anno|ano|an|godina|godiste|rok|rok produkcji|yil|arsmodell|evjarat|연식|年份|година|рік|ετος",
  km: "km|mileage|kilometrat|kilometra|kilometers|kilometres|kilometerstand|laufleistung|kilometrage|chilometri|chilometraggio|quilometros|przebieg|kilometraza|najezd|kilometre|miltal|kilometerstand|주행거리|里程|километража|пробег|пробіг|χιλιομετρα",
  miles: "miles|mileage miles|odometer miles",
  f: "fuel|fuel type|karburanti|lenda djegese|kraftstoff|treibstoff|kraftstoffart|carburant|carburante|alimentazione|combustivel|combustible|gorivo|paliwo|palivo|yakit|drivmedel|drivstoff|uzemanyag|연료|燃料|гориво|паливо|καυσιμο",
  g: "transmission|gearbox|gear|transmisioni|kambio|nderruesi|getriebe|boite|boite de vitesse|cambio|caixa|mjenjac|menjac|menuvac|skrzynia biegow|prevodovka|vites|vaxellada|girkasse|valto|변속기|变速箱|менувач|скоростна кутия|коробка|коробка передач|κιβωτιο",
  city: "city|qyteti|ort|stadt|standort|location|ville|citta|cidade|ciudad|grad|miasto|mesto|sehir|by|stad|varos|지역|城市|град|місто|πολη",
  img: "image|images|image url|photo|photos|photo url|foto|fotot|fotografia|bild|bilder|bild url|imazhi|imazhet|picture|pictures|img|immagine|slika|zdjecie|사진|图片|слика|фото|φωτογραφια",
  u: "url|link|linku|listing url|detail url|details url|web|webseite|lien|adresse url|링크|链接|линк|посилання|συνδεσμος",
};
const columns = {}, taken = new Set();
const assign = (field, i) => { if (i >= 0 && !(field in columns) && !taken.has(i)) { columns[field] = i; taken.add(i); } };
for (const pair of opt.map ?? []) {
  const [field, column = ""] = pair.split(/=(.*)/s), i = header.findIndex((h) => words(h) === words(column));
  if (!(field in names)) stop(`--map ${pair}: the field must be one of ${Object.keys(names).join(", ")}.`);
  if (i < 0) stop(`--map ${pair}: the file has no column "${column}". It has: ${header.join(", ")}.`);
  assign(field, i);
}
const heads = header.map(words), short = header.map((h) => words(h.replace(/[([].*?[)\]]/g, "")));
for (const list of [heads, short]) for (const [field, all] of Object.entries(names)) {
  for (const name of all.split("|")) assign(field, list.indexOf(name));
}
// "Price CHF" or "Kilometrat e vetures": the known name with other words around it.
for (const [field, all] of Object.entries(names)) {
  for (const name of all.split("|")) if ([...name].length > 3 || /[^\x00-\x7f]/.test(name)) assign(field, heads.findIndex((h, i) => !taken.has(i) && ` ${h} `.includes(` ${name} `)));
}
if (heads[columns.km]?.split(" ").some((w) => w === "miles" || w === "mi")) { columns.miles ??= columns.km; delete columns.km; }

// ---- Reading the values

/** Reads 12.500, 12,500, 12'500.-, 12 500,00 and 12500.50. */
function number(raw) {
  let s = raw.match(/\d[\d.,'’\s]*/)?.[0].replace(/['’\s]/g, "").replace(/[.,]+$/, "");
  if (!s) return NaN;
  const mark = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  if (mark >= 0) {
    const both = s.includes(".") && s.includes(","), many = s.split(s[mark]).length > 2;
    const decimal = both ? !many : !many && s.length - mark - 1 !== 3;
    s = decimal ? `${s.slice(0, mark).replace(/[.,]/g, "")}.${s.slice(mark + 1)}` : s.replace(/[.,]/g, "");
  }
  return Math.round(Number(s) * (/^\s*\d+([.,]\d)?\s*(tkm|k)\s*$/i.test(raw) ? 1000 : 1));
}
const known = new Set(Intl.supportedValuesOf("currency"));
const currencyIn = (s) => (s.includes("€") ? "EUR" : s.includes("£") ? "GBP" : s.includes("₩") ? "KRW" : s.includes("₺") ? "TRY" : s.includes("₴") ? "UAH" : (s.toUpperCase().match(/(?<![A-Z])[A-Z]{3}(?![A-Z])/g) ?? []).find((w) => known.has(w)));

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

// ?make= works with Latin letters, so the common Korean and Chinese names are written that way.
const latin = {
  현대: "Hyundai", 기아: "Kia", 제네시스: "Genesis", 쌍용: "SsangYong", 쉐보레: "Chevrolet", 르노: "Renault", 르노삼성: "Renault", 벤츠: "Mercedes-Benz", 아우디: "Audi", 폭스바겐: "Volkswagen",
  볼보: "Volvo", 미니: "MINI", 포르쉐: "Porsche", 테슬라: "Tesla", 토요타: "Toyota", 렉서스: "Lexus", 혼다: "Honda", 포드: "Ford", 지프: "Jeep", 랜드로버: "Land Rover",
  比亚迪: "BYD", 吉利: "Geely", 奇瑞: "Chery", 大众: "Volkswagen", 丰田: "Toyota", 本田: "Honda", 奔驰: "Mercedes-Benz", 宝马: "BMW", 奥迪: "Audi", 特斯拉: "Tesla", 现代: "Hyundai", 起亚: "Kia",
};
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
    km: columns.miles === undefined ? number(v("km")) : Math.round(number(v("miles")) * 1.609344),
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
