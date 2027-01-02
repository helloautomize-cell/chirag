import { isIndexable } from "@/lib/indexing";
import { SITE_URL } from "@/lib/seo/url";

/**
 * robots.txt as a route handler so it can switch per environment: open in
 * production, closed on previews and local builds. A named group replaces
 * the * group, so both carry the same rules.
 */

const BOTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "Amazonbot",
  "MistralAI-User",
  "CCBot",
];

const RULES = ["Allow: /", "Disallow: /api/", "Disallow: /*?_rsc="];

export const dynamic = "force-static";

export function GET(): Response {
  const lines = isIndexable
    ? [
        "User-agent: *",
        ...RULES,
        "",
        ...BOTS.map((bot) => `User-agent: ${bot}`),
        ...RULES,
        "",
        `Sitemap: ${SITE_URL}/sitemap.xml`,
      ]
    : ["User-agent: *", "Disallow: /"];
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
