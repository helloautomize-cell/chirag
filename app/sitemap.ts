import type { MetadataRoute } from "next";
import { allPages } from "@/lib/content";
import { abs } from "@/lib/seo/url";

/**
 * Every indexable content route. lastmod comes from the page's review date
 * (never the build time - that would tell crawlers everything changed on
 * every deploy). The 404 and /api routes stay out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return allPages().map((p) => ({
    url: abs(p.url),
    lastModified: p.fm.lastReviewed,
    images: [abs(p.fm.ogImage)],
  }));
}
