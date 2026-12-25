import { invoicesOf } from "@/lib/invoices";
import { clientIp, readKey, takeHit } from "@/lib/keys";
import { hasStore } from "@/lib/store";

const answer = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** GET with the header x-api-key: the invoices of that key. A key that has run out still shows them. */
export async function GET(req: Request) {
  if (!takeHit(`invoices:${clientIp(req)}`, 30, 600_000).ok) return answer({ error: "rate_limited" }, 429);
  const key = req.headers.get("x-api-key")?.trim() ?? "";
  if (readKey(key) === "invalid") return answer({ error: "invalid_key" }, 401);
  if (!hasStore) return answer({ error: "not_configured" }, 503);
  try {
    return answer({ invoices: (await invoicesOf(key)).map(({ id, number, date, description, amount, currency }) => ({ id, number, date, description, amount, currency })) });
  } catch (err) {
    console.error("Invoice list failed:", err instanceof Error ? err.message : err);
    return answer({ error: "other" }, 502);
  }
}
