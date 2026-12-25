import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { Invoice } from "./invoices";
import { logoBraces, logoName, logoSize } from "./logo-paths";
import { site } from "./site";

const navy = rgb(0.06, 0.13, 0.28), ink = rgb(0.09, 0.12, 0.2), soft = rgb(0.36, 0.42, 0.52), line = rgb(0.8, 0.84, 0.89), pale = rgb(0.955, 0.965, 0.98), white = rgb(1, 1, 1), sky = rgb(0.75, 0.83, 0.96), green = rgb(0.02, 0.45, 0.32);
/** The built-in PDF fonts only know Western letters. */
const western = (s: string) => s.replace(/[^\x20-\x7e\xa0-\xff]/g, "?");

/** Breaks text into lines that fit, also inside long words such as an email address. */
function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let row = "";
  for (const word of western(text).split(" ")) {
    let next = row ? `${row} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && row) { lines.push(row); next = word; }
    while (font.widthOfTextAtSize(next, size) > width) {
      let cut = next.length;
      while (font.widthOfTextAtSize(next.slice(0, cut), size) > width) cut--;
      lines.push(next.slice(0, cut));
      next = next.slice(cut);
    }
    row = next;
  }
  return [...lines, row];
}

const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
/** 6894 becomes "six thousand eight hundred ninety-four". Enough for amounts below a million. */
function words(n: number): string {
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${small[n % 10]}` : "");
  const [unit, name] = n < 1000 ? [100, "hundred"] : [1000, "thousand"];
  return `${words(Math.floor(n / unit))} ${name}${n % unit ? ` ${words(n % unit)}` : ""}`;
}

/** NOWPayments writes coin and network as one word: USDTTRC20 is USDT on TRC20. */
const coinName = (coin: string) => coin.replace(/^(USDT|USDC)(.+)$/, "$1 ($2 network)");

/** The number plate from the top of the site. y is its upper edge. */
function drawLogo(page: PDFPage, x: number, y: number, scale: number) {
  const { width: w, height: h } = logoSize, dark = rgb(0.06, 0.09, 0.16);
  const draw = (path: string, color: typeof dark) => page.drawSvgPath(path, { x, y, scale, color, borderWidth: 0 });
  const seal = (top: number, color: typeof dark, ring: typeof dark) => page.drawCircle({ x: x + 245.5 * scale, y: y - top * scale, size: 4.6 * scale, color, borderColor: ring, borderWidth: 0.9 * scale });
  draw(`M6 0H${w - 6}Q${w} 0 ${w} 6V${h - 6}Q${w} ${h} ${w - 6} ${h}H6Q0 ${h} 0 ${h - 6}V6Q0 0 6 0Z`, dark);
  draw(`M45.8 1.2H${w - 6}Q${w - 1.2} 1.2 ${w - 1.2} 6V${h - 6}Q${w - 1.2} ${h - 1.2} ${w - 6} ${h - 1.2}H45.8Z`, white);
  draw(`M45.8 1.2H6Q1.2 1.2 1.2 6V${h - 6}Q1.2 ${h - 1.2} 6 ${h - 1.2}H45.8Z`, rgb(0.114, 0.306, 0.847));
  draw(logoBraces, white);
  draw(logoName, dark);
  seal(17, rgb(0.73, 0.78, 0.84), rgb(0.5, 0.56, 0.65));
  seal(29, rgb(0.98, 0.7, 0.13), rgb(0.76, 0.45, 0.05));
}

/** One A4 page. */
export async function invoicePdf(x: Invoice): Promise<Uint8Array> {
  const pdf = await PDFDocument.create(), page = pdf.addPage([595.28, 841.89]);
  const [normal, bold] = await Promise.all([pdf.embedFont(StandardFonts.Helvetica), pdf.embedFont(StandardFonts.HelveticaBold)]);
  const left = 48, right = 547.28, middle = 305;
  const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const web = site.url.replace(/^https?:\/\//, "");
  pdf.setTitle(`Invoice ${x.number}`);
  pdf.setAuthor(site.creator);
  pdf.setSubject(x.description);
  pdf.setCreationDate(new Date(x.date));

  type Look = { size?: number; font?: PDFFont; color?: typeof ink; end?: boolean };
  const put = (text: string, at: number, y: number, { size = 9.5, font = normal, color = ink, end = false }: Look = {}) =>
    page.drawText(western(text), { x: end ? at - font.widthOfTextAtSize(western(text), size) : at, y, size, font, color });
  const block = (text: string, at: number, y: number, width: number, look: Look = {}, step = 13) => {
    const rows = wrap(text, look.font ?? normal, look.size ?? 9.5, width);
    rows.forEach((row, i) => put(row, at, y - i * step, look));
    return y - rows.length * step;
  };
  const rule = (y: number, from = left, to = right, color = line) => page.drawLine({ start: { x: from, y }, end: { x: to, y }, thickness: 0.75, color });
  const box = (at: number, y: number, width: number, height: number, color?: typeof ink) => page.drawRectangle({ x: at, y, width, height, color, borderColor: line, borderWidth: 0.75 });
  const label = (text: string, at: number, y: number, look: Look = {}) => put(text.toUpperCase(), at, y, { size: 7.5, font: bold, color: soft, ...look });

  // Letterhead
  page.drawRectangle({ x: 0, y: 751.89, width: 595.28, height: 90, color: navy });
  drawLogo(page, left, 818, 0.62);
  put("Car listings data service", left, 772, { size: 9.5, color: sky });
  put("INVOICE", right, 797, { size: 20, font: bold, color: white, end: true });
  put(`No. ${x.number}`, right, 772, { size: 9.5, color: sky, end: true });

  // Facts
  box(left, 692, right - left, 40, pale);
  [["Invoice number", x.number], ["Invoice date", day(x.date)], ["Payment date", day(x.date)], ["Status", "PAID IN FULL"]].forEach(([name, value], i) => {
    const at = left + 12 + i * 125;
    if (i) page.drawLine({ start: { x: at - 12, y: 692 }, end: { x: at - 12, y: 732 }, thickness: 0.75, color: line });
    label(name, at, 717);
    put(value, at, 702, { font: bold, color: i === 3 ? green : ink });
  });

  // Parties
  label("Seller", left, 668);
  put(site.creator, left, 652, { size: 11, font: bold });
  [`Operator of ${site.brand}`, site.email, site.whatsapp, web].forEach((row, i) => put(row, left, 637 - i * 13));
  label("Billed to", middle, 668);
  block(x.email, middle, 652, right - middle, { size: 11, font: bold }, 14);

  // Items
  const cols = { no: left + 10, text: left + 36, qty: 392, price: 468, sum: right - 10 };
  page.drawRectangle({ x: left, y: 556, width: right - left, height: 24, color: navy });
  const head: Look = { color: white };
  label("No.", cols.no, 565, head);
  label("Description", cols.text, 565, head);
  label("Quantity", cols.qty, 565, { ...head, end: true });
  label("Unit price", cols.price, 565, { ...head, end: true });
  label("Amount", cols.sum, 565, { ...head, end: true });
  put("1", cols.no, 538);
  put("1", cols.qty, 538, { end: true });
  put(money(x.amount), cols.price, 538, { end: true });
  put(money(x.amount), cols.sum, 538, { end: true });
  let y = block(x.description, cols.text, 538, 275, { font: bold });
  for (const row of [...x.details, `Service period: ${day(x.date)} to ${day(x.until)}`]) y = block(row, cols.text, y - 1, 275, { size: 8.5, color: soft }, 12);
  y -= 2;
  page.drawRectangle({ x: left, y, width: right - left, height: 556 - y, borderColor: line, borderWidth: 0.75 });

  // Totals
  const top = y - 20;
  label("Amount in words", left, top);
  const said = words(Math.floor(x.amount)), cents = Math.round((x.amount % 1) * 100);
  block(`${said[0].toUpperCase()}${said.slice(1)} US dollars and ${String(cents).padStart(2, "0")}/100`, left, top - 15, 220);
  y = top;
  for (const [name, value] of [["Subtotal", money(x.amount)], ["Tax (none charged)", money(0)]]) {
    put(name, middle + 10, y, { color: soft });
    put(value, cols.sum, y, { end: true });
    y -= 17;
  }
  y -= 7;
  page.drawRectangle({ x: middle, y: y - 12, width: right - middle, height: 24, color: navy });
  put(`Total (${x.currency})`, middle + 10, y - 3.5, { size: 11, font: bold, color: white });
  put(money(x.amount), cols.sum, y - 3.5, { size: 11, font: bold, color: white, end: true });
  y -= 29;
  for (const [name, value, color] of [["Amount paid", money(x.amount), green], ["Balance due", money(0), ink]] as const) {
    put(name, middle + 10, y, { color: soft });
    put(value, cols.sum, y, { font: bold, color, end: true });
    y -= 17;
  }

  // Payment
  y -= 14;
  put("Payment details", left, y, { size: 11, font: bold, color: navy });
  y -= 10;
  for (const [name, value] of [["Payment method", "Cryptocurrency, processed by NOWPayments"], ["Amount received", `${x.crypto.amount} ${coinName(x.crypto.coin)}`], ["NOWPayments payment ID", x.paymentId], ["Payment confirmed", day(x.date)]]) {
    y -= 20;
    box(left, y, 160, 20, pale);
    box(left + 160, y, right - left - 160, 20);
    put(name, left + 10, y + 6.5, { size: 9, color: soft });
    put(value, left + 170, y + 6.5, { size: 9 });
  }

  // Terms
  y -= 26;
  put("Terms and notes", left, y, { size: 11, font: bold, color: navy });
  y -= 16;
  [
    "This invoice has been paid in full. No further payment is required.",
    `A full refund can be requested within 14 days of the payment date, under the Refund Policy at ${web}/refund-policy.`,
    `The service is provided under the Terms of Service at ${web}/terms.`,
    `This document was issued electronically by ${site.creator}.`,
  ].forEach((row, i) => {
    put(`${i + 1}.`, left, y, { size: 8.5, color: soft });
    y = block(row, left + 14, y, right - left - 14, { size: 8.5, color: soft }, 12) - 1;
  });

  // Foot
  rule(66, left, right, navy);
  put(`Questions about this invoice? Please quote the number ${x.number}.`, left, 51, { size: 8.5, color: soft });
  put(`Email: ${site.email}   |   Phone: ${site.whatsapp}`, left, 37, { size: 9, font: bold, color: navy });
  put("Page 1 of 1", right, 37, { size: 8.5, color: soft, end: true });
  return pdf.save();
}
