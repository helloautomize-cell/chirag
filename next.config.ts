import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net",
  "frame-src 'self' https://www.google.com https://maps.google.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me",
].join("; ");

/** 301s: the kit's old-URL map plus each page's frontmatter redirectFrom. */
function collectRedirects(): { source: string; destination: string; permanent: true }[] {
  const map = new Map<string, string>();
  const seed = fs.readFileSync(
    path.join(process.cwd(), "resources", "docs", "seo", "redirects.csv"),
    "utf8",
  );
  for (const line of seed.split("\n").slice(1)) {
    const [source, destination, status] = line.split(",").map((s) => s.trim());
    if (source && destination && status === "301") map.set(source, destination);
  }
  const contentRoot = path.join(process.cwd(), "resources", "content");
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".md")) {
        const { data } = matter(fs.readFileSync(p, "utf8"));
        const url = String(data.url ?? "");
        for (const from of (data.redirectFrom as string[] | undefined) ?? []) {
          if (from && url && !map.has(from)) map.set(from, url);
        }
      }
    }
  };
  walk(contentRoot);
  return [...map.entries()].map(([source, destination]) => ({
    source,
    destination,
    permanent: true,
  }));
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

// Previews and local builds stay fully noindexed (SITE_INDEXABLE off).
const indexable =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
if (!indexable) {
  securityHeaders.push({ key: "X-Robots-Tag", value: "noindex" });
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // The .md mirror handler reads resources/content at request time.
  outputFileTracingIncludes: { "/api/md": ["./resources/content/**/*.md"] },
  async redirects() {
    return collectRedirects();
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
