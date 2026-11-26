import { allPages } from "@/lib/content";
import { SITE_URL, abs } from "@/lib/seo/url";
import { site } from "@/lib/site";

/**
 * RSS 2.0 for the health library. Deliberately NOT /feed - that old
 * WordPress path returns 410. Full text in content:encoded.
 */
export const dynamic = "force-static";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function GET(): Response {
  const posts = allPages().filter((p) => p.fm.type === "post");
  const items = posts
    .map((p) => {
      const pub = p.datePublished
        ? new Date(`${p.datePublished}T00:00:00+05:30`).toUTCString()
        : "";
      return `  <item>
    <title>${esc(p.fm.seoTitleBase)}</title>
    <link>${abs(p.url)}</link>
    <guid isPermaLink="true">${abs(p.url)}</guid>
    <description>${esc(p.fm.description)}</description>${pub ? `\n    <pubDate>${pub}</pubDate>` : ""}
    <content:encoded><![CDATA[${p.html}]]></content:encoded>
  </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(`${site.brand} Health Library`)}</title>
  <link>${SITE_URL}/health-library/</link>
  <atom:link href="${SITE_URL}/health-library/feed.xml" rel="self" type="application/rss+xml"/>
  <description>${esc("Doctor-reviewed heart health guides in plain words, by Dr. Chirag Agrawal, cardiologist in Raipur.")}</description>
  <language>en-IN</language>
${items}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
