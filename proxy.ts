import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/seo/url";

/**
 * Request-time routing (Next 16 "proxy", formerly middleware):
 * 1. Production only: 308 non-Vercel hosts that are not the canonical
 *    host (www vs non-www) to SITE_URL. *.vercel.app serves directly,
 *    with X-Robots-Tag: noindex so only the real domain is indexed.
 * 2. 410 Gone for old WordPress paths, with X-Robots-Tag: noindex so
 *    Google drops them quickly.
 * 3. /<page path>.md -> the markdown mirror route handler.
 */

const GONE = [
  "/wp-content/",
  "/wp-includes/",
  "/wp-json/",
  "/xmlrpc.php",
  "/feed",
  "/comments/feed",
  "/wp-admin/",
  "/wp-login.php",
];

function isGone(pathname: string): boolean {
  const p = pathname.toLowerCase();
  return GONE.some((g) => p.startsWith(g) || p === g.replace(/\/$/, ""));
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (process.env.VERCEL_ENV === "production") {
    const canonical = new URL(SITE_URL).host;
    const host = request.headers.get("host") ?? "";
    // Vercel system domains (*.vercel.app) serve directly; the canonical
    // redirect only applies once the real domain is attached, and a custom
    // host can't reach this deployment before that anyway.
    const isVercelHost = host.endsWith(".vercel.app");
    if (host && host !== canonical && !isVercelHost) {
      const url = request.nextUrl.clone();
      url.host = canonical;
      url.port = "";
      url.protocol = "https:";
      return NextResponse.redirect(url, 308);
    }
  }

  const isVercelApp = (request.headers.get("host") ?? "").endsWith(".vercel.app");

  if (isGone(pathname)) {
    return new NextResponse("Gone", {
      status: 410,
      headers: { "X-Robots-Tag": "noindex" },
    });
  }

  if (pathname.endsWith(".md")) {
    const headers = new Headers(request.headers);
    headers.set("x-md-path", pathname.slice(0, -3));
    return NextResponse.rewrite(new URL("/api/md", request.url), {
      request: { headers },
    });
  }

  const response = NextResponse.next();
  if (isVercelApp) response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

export const config = {
  // Skip Next internals and file assets; .md requests must reach the proxy.
  // The wp-* subtrees are matched explicitly so even file-extension URLs
  // under them (uploads, includes) 410 rather than 404.
  matcher: [
    "/((?!_next/|images/|icon\\.svg|manifest\\.json|.*\\.(?:png|jpe?g|webp|avif|svg|ico|gif|woff2?|css|js|map|txt|xml)).*)",
    "/wp-content/:path*",
    "/wp-includes/:path*",
    "/wp-json/:path*",
    "/wp-admin/:path*",
  ],
};
