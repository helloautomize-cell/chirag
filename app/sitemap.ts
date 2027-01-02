import type { MetadataRoute } from "next";
import { allPages, modifiedDate } from "@/lib/content";
import { site } from "@/lib/site";
import { abs } from "@/lib/seo/url";

/** Extra real photos per page: the doctor portrait and the clinic photos. */
const PHOTOS: Record<string, string[]> = {
  "/": [site.person.photo.src, "/images/hospital.jpg"],
  "/about/": [site.person.photo.src],
  "/locations-and-timings/": ["/images/hospital.jpg", "/images/reception.jpg", "/images/sign.jpg"],
  "/book/": [site.person.photo.src],
};

/**
 * Every indexable content route. lastmod is the page's own edit or review
 * date, never the build time. The 404 and /api routes stay out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return allPages().map((p) => ({
    url: abs(p.url),
    lastModified: modifiedDate(p),
    images: [...new Set([p.fm.ogImage, ...(PHOTOS[p.url] ?? [])])].map(abs),
  }));
}
