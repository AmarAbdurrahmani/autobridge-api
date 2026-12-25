import { bodies, carArt, paintCount } from "@/lib/car-art";
import type { Body } from "@/lib/cars";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return bodies.flatMap((b) => Array.from({ length: paintCount }, (_, i) => ({ file: `${b}-${i}.svg` })));
}

export async function GET(_req: Request, ctx: RouteContext<"/cars/[file]">) {
  const { file } = await ctx.params;
  const match = /^([a-z]+)-(\d)\.svg$/.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  return new Response(carArt(match[1] as Body, Number(match[2])), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
