import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import type { Invoice } from "./invoices";
import { site } from "./site";

const ink = rgb(0.06, 0.09, 0.16), soft = rgb(0.39, 0.45, 0.55), line = rgb(0.89, 0.91, 0.94), blue = rgb(0.08, 0.36, 0.98), pale = rgb(0.97, 0.98, 0.99), green = rgb(0.02, 0.47, 0.34);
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

/** One A4 page. */
export async function invoicePdf(x: Invoice): Promise<Uint8Array> {
  const pdf = await PDFDocument.create(), page = pdf.addPage([595.28, 841.89]);
  const [normal, bold] = await Promise.all([pdf.embedFont(StandardFonts.Helvetica), pdf.embedFont(StandardFonts.HelveticaBold)]);
  const left = 56, right = 539.28, money = `$${x.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} ${x.currency}`;
  const date = new Date(x.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  pdf.setTitle(`Invoice ${x.number}`);
  pdf.setAuthor(site.brand);
  pdf.setCreationDate(new Date(x.date));

  type Look = { size?: number; font?: PDFFont; color?: typeof ink; end?: boolean };
  const put = (text: string, at: number, y: number, { size = 10, font = normal, color = ink, end = false }: Look = {}) =>
    page.drawText(western(text), { x: end ? at - font.widthOfTextAtSize(western(text), size) : at, y, size, font, color });
  const rule = (y: number) => page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1, color: line });
  const block = (text: string, at: number, y: number, width: number, look: Look = {}) => {
    const rows = wrap(text, look.font ?? normal, look.size ?? 10, width);
    rows.forEach((row, i) => put(row, at, y - i * 15, look));
    return y - rows.length * 15;
  };

  page.drawRectangle({ x: 0, y: 833.89, width: 595.28, height: 8, color: blue });
  put(site.brand, left, 772, { size: 20, font: bold });
  put("INVOICE", right, 772, { size: 20, font: bold, color: blue, end: true });
  put(x.number, right, 754, { color: soft, end: true });

  put("From", left, 712, { size: 9, color: soft });
  put(site.creator, left, 696, { font: bold });
  put(site.email, left, 681);
  put(site.url.replace(/^https?:\/\//, ""), left, 666);
  put("Billed to", 236, 712, { size: 9, color: soft });
  block(x.email, 236, 696, 170, { font: bold });
  put("Date", right, 712, { size: 9, color: soft, end: true });
  put(date, right, 696, { font: bold, end: true });
  put("PAID", right, 674, { font: bold, color: green, end: true });

  page.drawRectangle({ x: left, y: 588, width: right - left, height: 28, color: pale });
  put("Description", left + 12, 598, { size: 9, font: bold, color: soft });
  put("Amount", right - 12, 598, { size: 9, font: bold, color: soft, end: true });
  put(money, right - 12, 564, { end: true });
  let y = block(x.description, left + 12, 564, 340) - 6;
  rule(y);
  y -= 28;
  put("Total paid", left + 12, y, { size: 12, font: bold });
  put(money, right - 12, y, { size: 12, font: bold, end: true });

  y -= 52;
  put("Payment", left, y, { size: 12, font: bold });
  for (const [name, value] of [["Method", "Cryptocurrency, through NOWPayments"], ["Crypto paid", `${x.crypto.amount} ${x.crypto.coin}`], ["NOWPayments payment ID", x.paymentId]]) {
    y -= 22;
    put(name, left, y, { color: soft });
    put(value, 236, y);
  }

  rule(96);
  put(`Questions about this invoice? Write to ${site.email} and include the number ${x.number}.`, left, 76, { size: 9, color: soft });
  return pdf.save();
}
