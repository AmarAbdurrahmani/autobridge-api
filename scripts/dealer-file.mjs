// Reads the files that dealers export. Used by import-csv.mjs and map-dealer-feeds.mjs.

const oldEncodings = { ba: 1250, hr: 1250, si: 1250, cz: 1250, hu: 1250, pl: 1250, ro: 1250, mk: 1251, bg: 1251, ua: 1251, gr: 1253, tr: 1254 };
/** Turns the bytes into text. `label` is the encoding an XML file names itself. */
export function decode(bytes, cc, label) {
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) throw new Error("This is an Excel file. Open it in Excel and choose File, Save As, \"CSV UTF-8\".");
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch {}
  const name = label ?? { kr: "euc-kr", cn: "gbk" }[cc] ?? `windows-${oldEncodings[cc] ?? 1252}`;
  return new TextDecoder(name).decode(bytes);
}

/** Splits a CSV file into its header and its rows. */
export function parseCsv(source) {
  // Excel sometimes writes the separator into the first line.
  const text = source.replace(/^\uFEFF/, "").replace(/^sep=.\r?\n/i, ""), firstLine = text.split("\n", 1)[0];
  const separator = [";", "\t", ",", "|"].reduce((best, s) => (firstLine.split(s).length > firstLine.split(best).length ? s : best));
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
  const [header, ...lines] = rows;
  return { header, lines };
}

export const words = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const names = {
  id: "id|nr|sku|vin|inventory number|stock number|stock no|stock|vehicle id|listing id|ref|reference|fahrzeugnummer|interne nummer|numri|kodi|sifra",
  t: "title|titulli|titel|titre|titolo|titulo|naslov|tytul|baslik|제목|заголовок|name|emri|bezeichnung",
  make: "make|brand|manufacturer|marka|marke|marque|marca|hersteller|merke|marke|znacka|제조사|브랜드|品牌|марка",
  model: "model|modeli|modell|modele|modello|modelo|모델|型号|модел|модель",
  variant: "variant|version|versioni|trim|ausfuhrung|finition|allestimento|versao|등급",
  p: "price|sale price|cmimi|preis|verkaufspreis|prix|prezzo|preco|precio|cena|cijena|fiyat|pris|ar|가격|价格|цена|ціна|τιμη",
  cur: "currency|monedha|valuta|wahrung|devise|moeda|moneda|para birimi|валута|통화",
  eur: "eur|price eur|cmimi eur|price in eur|price in euro|cmimi ne euro|preis eur",
  y: "year|model year|viti|viti i prodhimit|jahr|baujahr|erstzulassung|first registration|annee|anno|ano|an|godina|godiste|rok|rok produkcji|yil|arsmodell|evjarat|연식|年份|година|рік|ετος",
  km: "km|mileage|odometer|kilometrat|kilometra|kilometers|kilometres|kilometerstand|laufleistung|kilometrage|chilometri|chilometraggio|quilometros|przebieg|kilometraza|najezd|kilometre|miltal|kilometerstand|주행거리|里程|километража|пробег|пробіг|χιλιομετρα",
  miles: "miles|mileage miles|odometer miles",
  f: "fuel|fuel type|karburanti|lenda djegese|kraftstoff|treibstoff|kraftstoffart|carburant|carburante|alimentazione|combustivel|combustible|gorivo|paliwo|palivo|yakit|drivmedel|drivstoff|uzemanyag|연료|燃料|гориво|паливо|καυσιμο",
  g: "transmission|gearbox|gear|transmisioni|kambio|nderruesi|getriebe|boite|boite de vitesse|cambio|caixa|mjenjac|menjac|menuvac|skrzynia biegow|prevodovka|vites|vaxellada|girkasse|valto|변속기|变速箱|менувач|скоростна кутия|коробка|коробка передач|κιβωτιο",
  city: "city|qyteti|ort|stadt|standort|location|ville|citta|cidade|ciudad|grad|miasto|mesto|sehir|by|stad|varos|지역|城市|град|місто|πολη",
  img: "image|images|image url|photo|photos|photo url|foto|fotot|fotografia|bild|bilder|bild url|imazhi|imazhet|picture|pictures|img|immagine|slika|zdjecie|사진|图片|слика|фото|φωτογραφια",
  u: "url|link|linku|listing url|detail url|details url|web|webseite|lien|adresse url|링크|链接|линк|посилання|συνδεσμος",
};

/** Finds out which column holds which field. `maps` are choices like "city=Branch" that go first. */
export function findColumns(header, maps = []) {
  const columns = {}, taken = new Set();
  const assign = (field, i) => { if (i >= 0 && !(field in columns) && !taken.has(i)) { columns[field] = i; taken.add(i); } };
  for (const pair of maps) {
    const [field, column = ""] = pair.split(/=(.*)/s), i = header.findIndex((h) => words(h) === words(column));
    if (!(field in names)) throw new Error(`--map ${pair}: the field must be one of ${Object.keys(names).join(", ")}.`);
    if (i < 0) throw new Error(`--map ${pair}: the file has no column "${column}". It has: ${header.join(", ")}.`);
    assign(field, i);
  }
  const heads = header.map(words), short = header.map((h) => words(h.replace(/[([].*?[)\]]/g, "")));
  for (const list of [heads, short]) for (const [field, all] of Object.entries(names)) {
    for (const name of all.split("|")) assign(field, list.indexOf(name));
  }
  // "Price CHF" or "Kilometrat e vetures": the known name with other words around it.
  for (const [field, all] of Object.entries(names)) {
    for (const name of all.split("|")) if (!(field === "t" && /^(name|emri)$/.test(name)) && ([...name].length > 3 || /[^\x00-\x7f]/.test(name))) assign(field, heads.findIndex((h, i) => !taken.has(i) && (field === "city" || !/dealer|seller|contact|handler|shites/.test(h)) && ` ${h} `.includes(` ${name} `)));
  }
  return { columns, taken };
}

/** Reads 12.500, 12,500, 12'500.-, 12 500,00 and 12500.50. */
export function number(raw) {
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
export const currencyIn = (s) => (s.includes("€") ? "EUR" : s.includes("£") ? "GBP" : s.includes("₩") ? "KRW" : s.includes("₺") ? "TRY" : s.includes("₴") ? "UAH" : (s.toUpperCase().match(/(?<![A-Z])[A-Z]{3}(?![A-Z])/g) ?? []).find((w) => known.has(w)));

/** The mileage in km. British and American dealers mean miles unless they write km. */
export function kilometres(cells, columns, header, cc) {
  const raw = cells[columns.miles ?? columns.km] ?? "", unit = `${words(header[columns.km] ?? "")} ${raw.toLowerCase()}`;
  const miles = columns.miles !== undefined || /(^|[^a-z])(miles?|mi)([^a-z]|$)/.test(unit) || (["gb", "us"].includes(cc) && !/km|kilom/.test(unit));
  return miles ? Math.round(number(raw) * 1.609344) : number(raw);
}

// ?make= works with Latin letters, so the common Korean and Chinese names are written that way.
export const latin = {
  현대: "Hyundai", 기아: "Kia", 제네시스: "Genesis", 쌍용: "SsangYong", 쉐보레: "Chevrolet", 르노: "Renault", 르노삼성: "Renault", 벤츠: "Mercedes-Benz", 아우디: "Audi", 폭스바겐: "Volkswagen",
  볼보: "Volvo", 미니: "MINI", 포르쉐: "Porsche", 테슬라: "Tesla", 토요타: "Toyota", 렉서스: "Lexus", 혼다: "Honda", 포드: "Ford", 지프: "Jeep", 랜드로버: "Land Rover",
  比亚迪: "BYD", 吉利: "Geely", 奇瑞: "Chery", 大众: "Volkswagen", 丰田: "Toyota", 本田: "Honda", 奔驰: "Mercedes-Benz", 宝马: "BMW", 奥迪: "Audi", 特斯拉: "Tesla", 现代: "Hyundai", 起亚: "Kia",
};
