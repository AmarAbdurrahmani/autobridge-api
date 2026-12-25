import { createKey, takeHit } from "@/lib/keys";
import { byCc } from "@/lib/markets";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; market?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const market = typeof body?.market === "string" ? body.market : "all";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return Response.json({ error: "invalid_email" }, { status: 400 });
  if (market !== "all" && !byCc.has(market)) return Response.json({ error: "unknown_market" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!takeHit(`keys:${ip}`, 10, 3_600_000).ok) return Response.json({ error: "rate_limited" }, { status: 429 });

  const key = createKey(market);

  // Optional: forward the sign-up to a CRM, sheet, Slack or email service.
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, market, key, at: new Date().toISOString() }),
      signal: AbortSignal.timeout(4000),
    }).catch((err) => console.error("Lead webhook failed:", err));
  }
  return Response.json({ key, market });
}
