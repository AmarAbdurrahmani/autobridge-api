import type { CarRow } from "@/lib/cars";
import { feedMarkets, MAX_FEED_ROWS, saveFeed } from "@/lib/feed";
import { clientIp, sameText, takeHit } from "@/lib/keys";
import { checkRow } from "@/lib/row";
import { hasStore } from "@/lib/store";

const fail = (status: number, code: string, message: string, extra = {}) =>
  Response.json({ error: { code, message, ...extra } }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * POST { cc, rows, source? } with the header x-admin-secret. Replaces the listings of a market
 * for 24 hours. Every market takes a feed, except those read from AutoScout24. Send only listings you have the right to publish. An empty `rows` removes them.
 */
export async function POST(req: Request) {
  const secret = process.env.ADMIN_INGEST_SECRET?.trim() ?? "";
  if (secret.length < 24 || !hasStore) return fail(503, "not_configured", "Set ADMIN_INGEST_SECRET (24 characters or more) and the Upstash variables.");
  if (!sameText(req.headers.get("x-admin-secret") ?? "", secret)) {
    return takeHit(`ingest:${clientIp(req)}`, 10, 600_000).ok ? fail(401, "bad_secret", "The x-admin-secret header is missing or wrong.") : fail(429, "rate_limited", "Too many tries. Wait ten minutes.");
  }

  const raw = await req.text();
  if (raw.length > 2_000_000) return fail(413, "too_large", "Send at most 2 MB.");
  let body: { cc?: unknown; rows?: unknown; source?: unknown } | null = null;
  try { body = JSON.parse(raw.replace(/^\uFEFF/, "")); } catch {}
  const cc = typeof body?.cc === "string" ? body.cc.toLowerCase() : "";
  if (!feedMarkets.includes(cc)) return fail(400, "bad_market", `cc must be one of: ${feedMarkets.join(", ")}.`);
  if (!Array.isArray(body?.rows) || body.rows.length > MAX_FEED_ROWS) return fail(400, "bad_rows", `rows must be a list of at most ${MAX_FEED_ROWS} listings.`);

  // All or nothing: one wrong row rejects the delivery, so a broken feed cannot replace a good one.
  const rows: CarRow[] = [], problems: { row: number; fields: string[] }[] = [];
  const ids = new Set<string>();
  body.rows.forEach((input, row) => {
    const checked = checkRow(input);
    if (Array.isArray(checked)) problems.push({ row, fields: checked });
    else if (ids.has(checked.id)) problems.push({ row, fields: ["id (used twice)"] });
    else { ids.add(checked.id); rows.push(checked); }
  });
  if (problems.length) return fail(422, "invalid_rows", `${problems.length} rows are missing fields or have wrong values. Nothing was saved.`, { problems: problems.slice(0, 20) });

  const source = typeof body.source === "string" && body.source.trim() ? body.source.trim().slice(0, 60) : rows.length ? new URL(rows[0].u).hostname.replace(/^www\./, "") : "";
  try {
    const expiresAt = await saveFeed(cc, source, rows);
    return Response.json({ cc, live: rows.length > 0, saved: rows.length, expiresAt }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Feed was not saved:", err instanceof Error ? err.message : err);
    return fail(502, "store_failed", "Upstash did not answer. Nothing was changed. Try again.");
  }
}
