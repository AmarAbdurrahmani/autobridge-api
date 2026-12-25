import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/docs", "/terms", "/privacy", "/refund-policy"].map((path) => ({ url: site.url + path }));
}
