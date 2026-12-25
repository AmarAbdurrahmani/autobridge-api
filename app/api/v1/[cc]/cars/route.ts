import type { NextRequest } from "next/server";
import { GET as v1 } from "@/app/v1/[...path]/route";
import type { CarsResponse } from "@/lib/cars";

export { OPTIONS } from "@/app/v1/[...path]/route";

/** Same data, keys and limits as /v1/{cc}/cars. Rows carry `cc` here and leave out `eur`. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/v1/[cc]/cars">) {
  const { cc } = await ctx.params;
  const res = await v1(req, { params: Promise.resolve({ path: [cc, "cars"] }) });
  if (!res.ok) return res;
  const body = (await res.json()) as CarsResponse;
  const rows = body.rows.map(({ id, src, t, p, cur, y, km, f, g, city, img, u }) => ({ id, src, cc: body.cc, t, p, cur, y, km, f, g, city, img, u }));
  const headers = new Headers(res.headers);
  headers.delete("content-length");
  return Response.json({ ...body, rows }, { headers });
}
