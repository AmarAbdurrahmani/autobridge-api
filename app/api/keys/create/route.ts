import { clientIp, createKey, isEmail, notify } from "@/lib/keys";
import { sendKeyMail } from "@/lib/mail";
import { byCc } from "@/lib/markets";
import { claimMail, hasStore, releaseMail, saveFreeKey, takeSharedHit } from "@/lib/store";

/**
 * Creates a free key, saves it and emails it. Answers { key, market, sent } for a new key.
 * An address that already has a key gets it by email only, { existing: true, sent }, because
 * whoever typed the address may not be its owner.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; market?: unknown } | null;
  const market = typeof body?.market === "string" ? body.market : "all";
  if (!isEmail(body?.email)) return Response.json({ error: "invalid_email" }, { status: 400 });
  if (market !== "all" && !byCc.has(market)) return Response.json({ error: "unknown_market" }, { status: 400 });
  if (!(await takeSharedHit(`keys:${clientIp(req)}`, 10, 3_600_000)).ok) return Response.json({ error: "rate_limited" }, { status: 429 });

  const email = body.email.trim().toLowerCase();
  let saved = { key: createKey(market), isNew: true };
  let mayMail = true;
  if (hasStore) {
    try {
      saved = await saveFreeKey(email, market, saved.key);
      mayMail = await claimMail(email);
    } catch (err) {
      // The key is signed and works without the database, so the customer still gets it.
      console.error("Key was not saved:", err instanceof Error ? err.message : err);
    }
  }

  let sent = !mayMail;
  if (mayMail) {
    sent = await sendKeyMail(email, saved.key, saved.key.split("_")[2]);
    if (!sent && hasStore) await releaseMail(email).catch(() => {});
  }
  if (!saved.isNew) return Response.json({ existing: true, sent }, { status: sent ? 200 : 502 });

  await notify({ type: "free_key", email, market, key: saved.key });
  return Response.json({ key: saved.key, market, sent });
}
