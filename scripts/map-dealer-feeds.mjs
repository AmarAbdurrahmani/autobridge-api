/*
 * Turns every dealer file in feeds/ (CSV or XML) into one clean file per country: feeds/ready-<cc>.csv.
 *
 *   node scripts/map-dealer-feeds.mjs [--city xk=Prizren]
 *
 * The country comes from a country column, or from the file name: feeds/auto-ilir-xk.csv. Rows that cannot be used
 * are left out and listed in feeds/skipped.csv. Nothing is sent. Needs Node.js 22.18 or newer.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { currencyIn, decode, findColumns, kilometres, latin, names, number, parseCsv, words } from "./dealer-file.mjs";

process.removeAllListeners("warning");
const [{ markets }, { normalize }, { checkRow }] = await Promise.all(["markets", "normalize", "row"].map((f) => import(`../lib/${f}.ts`)));
const { values: opt } = parseArgs({ options: { dir: { type: "string", default: "feeds" }, city: { type: "string", multiple: true, default: [] } } });
const cities = Object.fromEntries(opt.city.map((x) => x.split("=")));

// ---- Countries

const countries = new Map(markets.flatMap((m) => [[m.cc, m.cc], [words(m.name), m.cc]]));
for (const language of ["en", "sq", "de", "fr", "it", "pt", "es", "pl", "tr", "hr", "ko", "zh"]) {
  const say = new Intl.DisplayNames([language], { type: "region" });
  for (const { cc } of markets) countries.set(words(say.of(cc.toUpperCase())), cc);
}
for (const [name, cc] of [["uk", "gb"], ["great britain", "gb"], ["england", "gb"], ["usa", "us"], ["kosova", "xk"], ["ks", "xk"], ["korea", "kr"], ["turkey", "tr"], ["czech republic", "cz"], ["bosnia", "ba"], ["bih", "ba"], ["macedonia", "mk"], ["maqedonia", "mk"]]) countries.set(name, cc);
const countryOf = (text) => countries.get(words(text));

// ---- Makes

const makes = "Abarth|Alfa Romeo|Alpine|Aston Martin|Audi|Bentley|BMW|BYD|Cadillac|Chery|Chevrolet|Chrysler|Citroën|Cupra|Dacia|Daewoo|Daihatsu|Dodge|DS|Ferrari|Fiat|Ford|Geely|Genesis|GMC|Honda|Hyundai|Infiniti|Isuzu|Iveco|Jaguar|Jeep|Kia|Lada|Lamborghini|Lancia|Land Rover|Lexus|Lincoln|Lotus|Maserati|Mazda|McLaren|Mercedes-Benz|MG|MINI|Mitsubishi|Nissan|Opel|Peugeot|Polestar|Porsche|Renault|Rolls-Royce|Rover|Saab|Seat|Skoda|Smart|SsangYong|Subaru|Suzuki|Tesla|Toyota|Vauxhall|Volkswagen|Volvo".split("|");
const makeNames = new Map([...makes.map((m) => [words(m), m]), ["vw", "Volkswagen"], ["mercedes", "Mercedes-Benz"], ["mercedes amg", "Mercedes-Benz"], ["merc", "Mercedes-Benz"], ["landrover", "Land Rover"], ["range rover", "Land Rover"], ["alfa", "Alfa Romeo"], ["chevy", "Chevrolet"], ["ssang yong", "SsangYong"]]);
/** Finds the make at the start of a title and splits the rest into model and variant. */
function splitTitle(title) {
  const parts = title.replace(/^\s*(19|20)\d{2}\s+/, "").trim().split(/\s+/);
  for (const n of [2, 1]) {
    const first = parts.slice(0, n).join(" "), make = makeNames.get(words(latin[first] ?? first));
    if (make && parts[n]) return { make, model: parts[n], variant: parts.slice(n + 1).join(" ") };
  }
  return null;
}

// ---- XML

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const plain = (s) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => (hex || dec ? String.fromCodePoint(Math.min(parseInt(hex ?? dec, hex ? 16 : 10), 0x10ffff)) : entities[name] ?? all));
const spaced = (tag) => tag.replace(/^.*:/, "").replace(/([a-z\d])([A-Z])/g, "$1 $2");
function parseXml(source) {
  const top = { tag: "", kids: [], text: "" }, stack = [top];
  for (const [, cdata, close, open, attributes, end, text] of source.matchAll(/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g)) {
    const here = stack.at(-1);
    if (cdata !== undefined) here.text += cdata;
    else if (text) here.text += plain(text);
    else if (close) { if (here.tag !== close || stack.length < 2) throw new Error(`the XML is broken at </${close}>`); stack.pop(); }
    else if (open) {
      const node = { tag: open, kids: [], text: "" };
      for (const [, name, a, b] of (attributes ?? "").matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) if (!name.startsWith("xmlns")) node.kids.push({ tag: name, kids: [], text: plain(a ?? b), attribute: true });
      here.kids.push(node);
      if (!end) stack.push(node);
    }
  }
  if (stack.length > 1) throw new Error(`the XML ends inside <${stack.at(-1).tag}>`);

  // The cars are the tag with the most fields in total: many repeated elements, each with several values.
  const leaves = (n) => (n.kids.length ? n.kids.reduce((sum, k) => sum + leaves(k), 0) : 1);
  let best = { score: 0, records: [] };
  (function look(node) {
    for (const [, records] of Map.groupBy(node.kids.filter((k) => !k.attribute), (k) => k.tag)) {
      const size = records.reduce((sum, r) => sum + leaves(r), 0) / records.length;
      if (size >= 5 && records.length * Math.min(size, 15) > best.score) best = { score: records.length * Math.min(size, 15), records };
    }
    node.kids.forEach(look);
  })(top.kids.length === 1 ? top.kids[0] : top);
  const known = new Set(Object.values(names).flatMap((all) => all.split("|"))), general = new Set(["name", "id", "title", "url", "link", "web"]);
  const rows = best.records.map((record) => {
    const row = new Map();
    (function flat(node, parent) {
      for (const kid of node.kids) {
        const tag = spaced(kid.tag), alone = !parent || (known.has(words(tag)) && !general.has(words(tag))), key = words(alone ? tag : `${parent} ${tag}`), value = kid.text.trim();
        if (value) row.set(key, row.has(key) ? `${row.get(key)} | ${value}` : value);
        flat(kid, tag);
      }
    })(record, "");
    return row;
  });
  const header = [...new Set(rows.flatMap((r) => [...r.keys()]))];
  return { header, lines: rows.map((r) => header.map((h) => r.get(h) ?? "")) };
}

// ---- Photos

const photoState = new Map();
async function answers(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, { method, signal: AbortSignal.timeout(10000), headers: { "User-Agent": "AutoBridgeAPI/1.0", Accept: "image/*" } });
      const type = res.headers.get("content-type") ?? "";
      if (res.ok && method === "GET" && /octet-stream|^$/.test(type)) {
        // Sent as a plain file: JPEG, PNG, GIF, WebP and AVIF are known by their first bytes.
        let start = Buffer.alloc(0);
        for await (const part of res.body ?? []) { start = Buffer.concat([start, part]); if (start.length >= 12) break; }
        return /^(ffd8ff|89504e47|47494638|52494646.{8}57454250|.{8}6674797061766966)/.test(start.toString("hex", 0, 12));
      }
      await res.body?.cancel();
      if (res.ok && type.startsWith("image/")) return true;
      if (res.ok && method === "HEAD" && /octet-stream|^$/.test(type)) continue;
      // Some servers do not allow HEAD.
      if (![400, 403, 405, 501].includes(res.status)) return false;
    } catch { return false; }
  }
  return false;
}
const photoWorks = (url) => { if (!photoState.has(url)) photoState.set(url, answers(url).then(async (ok) => ok || (await new Promise((done) => setTimeout(done, 1500)), answers(url)))); return photoState.get(url); };
/** Reserved or local addresses cannot belong to a real advert. */
const madeUp = (url) => /(^|\.)(example\.(com|org|net)|example|test|invalid|localhost|local)$/.test(new URL(url).hostname) || /^[\d.]+$|^\[/.test(new URL(url).hostname);
const links = (text) => [...text.matchAll(/https:\/\/[^\s;|"]+?(?=,\s*https?:|[\s;|"]|$)/g)].map((m) => m[0]).filter((u) => URL.canParse(u));

// ---- Every file

for (const f of readdirSync(opt.dir)) if (/^(ready-[a-z]{2}|skipped)\.csv$/.test(f)) rmSync(path.join(opt.dir, f));
const files = readdirSync(opt.dir).filter((f) => /\.(csv|txt|tsv|xml)$/i.test(f)).sort();
const good = new Map(), skipped = [], perCountry = new Map();
const count = (cc, what) => { const c = perCountry.get(cc) ?? { found: 0, valid: 0, reasons: new Map() }; perCountry.set(cc, c); c[what]++; return c; };
const candidates = [];

for (const file of files) {
  const fileCc = file.toLowerCase().replace(/\.[a-z]+$/, "").split(/[^a-z]+/).reverse().find((p) => p.length === 2 && countries.has(p));
  const skip = (row, title, reasons, cc = "?") => { skipped.push([file, row, cc, title, reasons.join("; ")]); const c = count(cc, "found"); for (const r of reasons) { const short = r.replace(/: ".*$/, ""); c.reasons.set(short, (c.reasons.get(short) ?? 0) + 1); } };
  let header, lines, columns, countryColumn;
  try {
    const bytes = readFileSync(path.join(opt.dir, file));
    if (/\.xml$/i.test(file)) ({ header, lines } = parseXml(decode(bytes, countries.get(fileCc), bytes.subarray(0, 200).toString("latin1").match(/encoding=["']([\w-]+)/i)?.[1])));
    else ({ header, lines } = parseCsv(decode(bytes, countries.get(fileCc))));
    countryColumn = header.findIndex((h) => /(^| )(country|country code|land|shteti|vendi|pays|paese|pais|kraj|zemlja|drzava|ulke|국가|国家)$/.test(words(h)));
    ({ columns } = findColumns(header.map((h, i) => (i === countryColumn ? "" : h))));
  } catch (err) { skip("", "", [`the file cannot be read: ${err.message}`], countries.get(fileCc)); continue; }

  const ids = new Set();
  for (const [i, cells] of lines.entries()) {
    if (cells.every((c) => !c)) continue;
    const v = (field) => cells[columns[field]] ?? "", reasons = [];
    const written = cells[countryColumn] ?? "", cc = written ? countryOf(written) : countries.get(fileCc);
    const title = v("t"), split = v("make") && v("model") ? null : splitTitle(title);
    const rawMake = latin[v("make")] ?? v("make"), make = split?.make ?? makeNames.get(words(rawMake)) ?? rawMake;
    const model = v("model") || split?.model || "";
    // Without a variant column, the part of the title after make and model is the variant.
    const rest = title && !split ? title.replace(/^\s*(19|20)\d{2}\s+/, "").split(/\s+/).filter((w) => !` ${words(`${rawMake} ${make} ${model}`)} `.includes(` ${words(w)} `)).join(" ") : split?.variant;
    const variant = v("variant") || rest || "", name = [make, model, variant].filter(Boolean).join(" ").slice(0, 150);
    const row = `${i + (/\.xml$/i.test(file) ? 1 : 2)}`;
    if (!cc) { skip(row, name || title, [written ? `country not supported: "${written}"` : "no country: add a country column or put the code into the file name, like dealer-xk.csv"]); continue; }

    const market = markets.find((m) => m.cc === cc), year = Number(v("y").match(/(?<!\d)(19|20)\d{2}(?!\d)/)?.[0]);
    const cur = (v("cur").toUpperCase() || currencyIn(v("p")) || currencyIn(header[columns.p] ?? "") || market.cur).toUpperCase();
    const u = links(v("u"))[0] ?? "", photos = links(v("img"));
    if (u && madeUp(u)) reasons.push("test data, not a real advert");
    const id = v("id") || createHash("sha1").update([name, v("km"), v("p"), photos[0], u].join("|")).digest("hex").slice(0, 12);
    if (ids.has(id)) reasons.push("the id is used twice in this file");
    ids.add(id);
    const clean = {
      id, src: "check", t: make && model ? name : "", p: number(v("p")), cur, eur: v("eur") ? number(v("eur")) : 1, y: year, km: kilometres(cells, columns, header, cc),
      f: /^el\.?$/i.test(v("f")) ? "electric" : normalize(v("f")).f, g: normalize(v("g")).g, city: v("city") || cities[cc] || "", img: photos[0] ?? "", u,
    };
    const why = { t: "no make and model", p: "no price", cur: "unknown currency", eur: "wrong price in euros", y: "no year", km: "no mileage", f: `fuel missing or not recognised: "${v("f")}"`, g: `gearbox missing or not recognised: "${v("g")}"`, city: "no city", img: "no https photo", u: "no https link", id: "wrong id" };
    const checked = checkRow(clean);
    if (Array.isArray(checked)) reasons.push(...checked.map((f) => why[f] ?? f));
    if (reasons.length) skip(row, name || title, reasons, cc);
    else candidates.push({ file, row, cc, name, photos, skip, clean, cells: { id, make, model, variant, year, km: clean.km, price: clean.p, currency: cur, fuel: clean.f, gearbox: clean.g, city: clean.city, link: u, eur: v("eur") ? clean.eur : "" } });
  }
}

// The first photo that opens is kept. Six at a time, so that no dealer's server is flooded.
const queue = [...candidates];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let c = queue.shift(); c; c = queue.shift()) for (const url of c.photos.slice(0, 3)) if (await photoWorks(url)) { c.cells.photo = url; break; }
}));

const usedIds = new Set();
for (const c of candidates) {
  if (!c.cells.photo) { c.skip(c.row, c.name, ["the photo does not open"], c.cc); continue; }
  // Two dealers may both have a car number 1.
  if (usedIds.has(`${c.cc}:${c.cells.id}`)) c.cells.id = `${words(c.file.replace(/\.\w+$/, "")).replaceAll(" ", "-")}-${c.cells.id}`.slice(0, 80);
  usedIds.add(`${c.cc}:${c.cells.id}`);
  count(c.cc, "found").valid++;
  good.set(c.cc, [...(good.get(c.cc) ?? []), c.cells]);
}

// ---- Writing

const csv = (rows) => `\uFEFF${rows.map((r) => r.map((v) => (/[;"\r\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v)).join(";")).join("\r\n")}\r\n`;
const head = readFileSync(new URL("../feed.example.csv", import.meta.url), "utf8").replace(/^\uFEFF/, "").trim().split(";");
for (const [cc, rows] of good) {
  // Only the dirham has no public rate, so its price in euros has to travel along.
  const all = rows.some((r) => r.currency === "MAD") ? [...head, "eur"] : head;
  writeFileSync(path.join(opt.dir, `ready-${cc}.csv`), csv([all, ...rows.map((r) => all.map((h) => r[h] ?? ""))]));
}
if (skipped.length) writeFileSync(path.join(opt.dir, "skipped.csv"), csv([["file", "row", "country", "car", "reason"], ...skipped]));

console.log(`\n${files.length} files read in ${opt.dir}/\n\n${"country".padEnd(24)}${"found".padStart(7)}${"valid".padStart(7)}${"skipped".padStart(9)}  reasons`);
for (const [cc, c] of [...perCountry].sort()) console.log(`${(cc === "?" ? "unknown" : `${cc} ${markets.find((m) => m.cc === cc).name}`).padEnd(24)}${String(c.found).padStart(7)}${String(c.valid).padStart(7)}${String(c.found - c.valid).padStart(9)}  ${[...c.reasons].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${n}x ${r}`).join(", ")}`);
if (good.size) console.log(`\nWritten: ${[...good.keys()].map((cc) => `ready-${cc}.csv`).join(", ")}. Check each one with: node scripts/import-csv.mjs ${opt.dir}/ready-<cc>.csv <cc>`);
else console.log("\nNo real listing was found, so no ready file was written.");
if (skipped.length) console.log(`Every skipped row and its reason: ${opt.dir}/skipped.csv`);
