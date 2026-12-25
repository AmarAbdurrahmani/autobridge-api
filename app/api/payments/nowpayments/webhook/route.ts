import { handlePayment, isFromNowPayments, takesCrypto, type Payment } from "@/lib/checkout/nowpayments";
import { site } from "@/lib/site";

/*
 * NOWPayments calls this whenever the status of a payment changes. `finished` activates the key and
 * writes the invoice. Any answer other than 200 makes NOWPayments repeat the message, if
 * repeats are switched on in its settings. The same message twice changes nothing.
 */
export async function POST(req: Request) {
  if (!takesCrypto()) return Response.json({ error: "not_configured" }, { status: 503 });
  const text = await req.text();
  let payload = null;
  try { if (text.length < 100_000) payload = JSON.parse(text); } catch {}
  if (!payload || typeof payload !== "object") return Response.json({ error: "bad_request" }, { status: 400 });
  if (!isFromNowPayments(req.headers.get("x-nowpayments-sig"), payload)) return Response.json({ error: "bad_signature" }, { status: 401 });
  try {
    const origin = site.url.includes("localhost") ? new URL(req.url).origin : site.url;
    return Response.json({ result: await handlePayment(payload as Payment, origin) });
  } catch (err) {
    console.error("NOWPayments webhook failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "try_again" }, { status: 500 });
  }
}
