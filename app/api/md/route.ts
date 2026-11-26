import { getPage } from "@/lib/content";

/**
 * Markdown mirror backend. proxy.ts rewrites /<page path>.md here, so
 * /tests/ecg.md serves the plain markdown of /tests/ecg/. noindexed on the
 * response so search engines index the HTML while AI agents can still
 * fetch the clean text.
 */
export function GET(request: Request): Response {
  const p = request.headers.get("x-md-path") ?? new URL(request.url).searchParams.get("p") ?? "";
  const norm = p.endsWith("/index") ? p.slice(0, -"/index".length) : p;
  const pagePath = norm === "" ? "/" : norm.endsWith("/") ? norm : `${norm}/`;
  const page = getPage(pagePath);
  if (!page) return new Response("Not found", { status: 404 });
  const header = [
    `# ${page.fm.title}`,
    "",
    `Canonical: ${page.url === "/" ? "/" : page.url}`,
    `Last reviewed: ${page.fm.lastReviewed}`,
    "",
    "",
  ].join("\n");
  return new Response(header + page.markdown + "\n", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
