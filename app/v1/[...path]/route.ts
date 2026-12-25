import type { NextRequest } from "next/server";
import { clientIp, readKey, takeHit } from "@/lib/keys";
import { renewedPlan, takeSharedHit } from "@/lib/store";
import { byCc } from "@/lib/markets";
import { dailyLimit } from "@/lib/plans";
import { findListing, getAllCars, getCars, isConnected, listMakes, listModels, SourceError } from "@/lib/scrapers/cars";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "x-api-key, content-type",
  "Access-Control-Expose-Headers": "x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset, x-data-mode",
};

const DAY = 86_400_000;

function whole(value: string | null, fallback: number, max: number) {
  if (value === null || value === "") return fallback;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : NaN;
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

export async function GET(req: NextRequest, ctx: RouteContext<"/v1/[...path]">) {
  const { path } = await ctx.params;
  const q = req.nextUrl.searchParams;
  const headers: Record<string, string> = { ...cors, "Cache-Control": "no-store", "X-Data-Mode": "none" };
  const fail = (status: number, code: string, message: string) =>
    Response.json({ error: { code, message } }, { status, headers });

  // The page's own demo calls without a key and gets a per-minute limit instead of a daily one.
  const key = req.headers.get("x-api-key");
  let plan = key ? readKey(key) : null;
  if (plan === "invalid") return fail(401, "invalid_key", "This API key is not valid.");
  if (plan === "expired") {
    try {
      const paid = await renewedPlan(key!);
      if (paid) plan = { plan: paid, market: "all" };
    } catch (err) {
      console.error("Renewal check failed:", err instanceof Error ? err.message : err);
      return fail(503, "try_again", "The key could not be checked. Try again in a minute.");
    }
  }
  if (plan === "expired") return fail(401, "expired_key", "This API key has expired.");
  const daily = plan ? dailyLimit[plan.plan] : null;
  const limit = daily ?? (plan ? 600 : 120);
  const hit = key ? await takeSharedHit(key, limit, daily ? DAY : 60_000) : takeHit(`ip:${clientIp(req)}`, limit, 60_000);
  headers["X-RateLimit-Limit"] = String(limit);
  headers["X-RateLimit-Remaining"] = String(hit.remaining);
  headers["X-RateLimit-Reset"] = String(hit.reset);
  if (!hit.ok) return fail(429, "rate_limited", daily ? `Daily limit of ${daily} requests reached.` : "Too many requests. Wait a minute and try again.");

  const page = whole(q.get("page"), 1, 100_000);
  const perPage = whole(q.get("limit"), 20, 50);
  if (Number.isNaN(page)) return fail(400, "bad_page", "page must be a whole number from 1 to 100000.");
  if (Number.isNaN(perPage)) return fail(400, "bad_limit", "limit must be a whole number from 1 to 50.");
  const pick = (name: string) => q.get(name)?.toLowerCase().trim() || undefined;
  const query = { make: pick("make"), model: pick("model"), fuel: pick("fuel"), page, limit: perPage };

  const bound = plan ? plan.market : "all";

  const send = (body: object, mode: string) => Response.json(body, { headers: { ...headers, "X-Data-Mode": mode } });
  try {
    if (path.length === 1 && path[0] === "cars") {
      if (bound !== "all") return fail(403, "market_not_in_plan", `This key only covers /v1/${bound}.`);
      const cars = await getAllCars(query);
      return send(cars, cars.mode);
    }

    const [ccRaw, resource] = path;
    const cc = ccRaw.toLowerCase();
    if (path.length !== 2) return fail(404, "not_found", "Unknown endpoint. See /docs.");
    const market = byCc.get(cc);
    if (!market) return fail(404, "unknown_market", `There is no market "${cc}".`);
    if (bound !== "all" && bound !== cc) return fail(403, "market_not_in_plan", `This key only covers /v1/${bound}.`);
    const live = isConnected(cc), mode = live ? "live" : "none";

    switch (resource) {
      case "cars": {
        const cars = await getCars(market, query);
        return send(cars, cars.mode);
      }
      case "listing": {
        const id = q.get("id");
        if (!id) return fail(400, "missing_id", "Send the row's id, for example ?id=...");
        const row = await findListing(cc, id);
        return row ? send({ cc, ...row }, "cached") : fail(404, "listing_not_found", "No recent listing has this id. Use an id from a new cars response.");
      }
      case "makes":
        return send({ cc, live, makes: await listMakes(cc) }, mode);
      case "models": {
        if (!query.make) return fail(400, "missing_make", "Send a make, for example ?make=bmw");
        const models = await listModels(cc, query.make);
        return models.length || !live ? send({ cc, live, make: query.make, models }, mode) : fail(404, "unknown_make", `No models for "${query.make}".`);
      }
      default:
        return fail(404, "not_found", "Unknown endpoint. See /docs.");
    }
  } catch (err) {
    if (err instanceof SourceError) return fail(503, "source_unavailable", err.message);
    throw err;
  }
}
