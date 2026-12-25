import { createHmac } from "node:crypto";
import { renewalOf, type PaddleTransaction } from "@/lib/checkout/card";
import { notify, sameText } from "@/lib/keys";
import { hasStore, saveRenewal } from "@/lib/store";

/*
 * Paddle calls this when a payment is completed. For a subscription renewal the customer's key
 * stays the same and works until the end of the new period.
 *
 * Any answer other than 200 makes Paddle send the event again later. Handling an event twice, or
 * two events in the wrong order, changes nothing: a renewal can only move the end date forward.
 */
const MAX_AGE = 5 * 60; // seconds

/** Paddle-Signature: ts=...;h1=... where h1 is the HMAC of "ts:body". There can be more than one h1. */
function isFromPaddle(header: string | null, body: string, secret: string) {
  const parts = (header ?? "").split(";").map((p) => p.trim().split("="));
  const ts = parts.find(([k]) => k === "ts")?.[1] ?? "";
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > MAX_AGE) return false;
  const expected = createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
  return parts.some(([k, v]) => k === "h1" && Boolean(v) && sameText(v, expected));
}

export async function POST(req: Request) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!secret || !hasStore) return Response.json({ error: "not_configured" }, { status: 503 });
  const body = await req.text();
  if (!isFromPaddle(req.headers.get("paddle-signature"), body, secret)) return Response.json({ error: "bad_signature" }, { status: 401 });

  try {
    const event = JSON.parse(body) as { event_type?: string; data?: PaddleTransaction };
    // The first payment needs no work here: /checkout/done already gives the customer the key.
    if (event.event_type !== "transaction.completed" || event.data?.origin !== "subscription_recurring") return Response.json({ ignored: true });
    const renewal = await renewalOf(event.data);
    if (!renewal) return Response.json({ ignored: true });
    const isNew = await saveRenewal(renewal.key, renewal.plan, renewal.until);
    if (isNew) await notify({ type: "renewal", provider: "paddle", id: event.data.id, plan: renewal.plan, key: renewal.key, until: new Date(renewal.until).toISOString() });
    return Response.json({ renewed: true });
  } catch (err) {
    console.error("Paddle webhook failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "try_again" }, { status: 500 });
  }
}
