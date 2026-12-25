import { invoicePdf } from "@/lib/invoice-pdf";
import { loadInvoice } from "@/lib/invoices";
import { clientIp, takeHit } from "@/lib/keys";
import { hasStore } from "@/lib/store";

const fail = (code: string, status: number) => Response.json({ error: code }, { status, headers: { "Cache-Control": "no-store" } });

/** The invoice as a PDF. The id is 32 random characters, so only the buyer knows the address. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{32}$/.test(id)) return fail("not_found", 404);
  if (!takeHit(`pdf:${clientIp(req)}`, 60, 600_000).ok) return fail("rate_limited", 429);
  if (!hasStore) return fail("not_configured", 503);
  try {
    const invoice = await loadInvoice(id);
    if (!invoice) return fail("not_found", 404);
    return new Response(Buffer.from(await invoicePdf(invoice)), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="invoice-${invoice.number}.pdf"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" },
    });
  } catch (err) {
    console.error("Invoice PDF failed:", err instanceof Error ? err.message : err);
    return fail("other", 500);
  }
}
