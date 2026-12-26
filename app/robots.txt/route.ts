import { isIndexable } from "@/lib/indexing";
import { site } from "@/lib/site";
import { SITE_URL } from "@/lib/seo/url";

/**
 * robots.txt as a route handler so it can switch per environment:
 * production allows every crawler in an explicit group (some AI bots only
 * obey a group that names them); previews and local builds disallow all.
 */

const BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Amazonbot",
  "CCBot",
  "cohere-ai",
  "MistralAI-User",
  "YouBot",
  "DiffBot",
  "Bytespider",
];

export const dynamic = "force-static";

export function GET(): Response {
  const credit = isIndexable ? `${site.agency.credit}, ${site.agency.url}` : site.agency.credit;
  const lines: string[] = [`# ${credit}`];
  if (isIndexable) {
    lines.push("User-agent: *", "Allow: /", "Disallow: /api/", "Disallow: /*?_rsc=", "");
    for (const bot of BOTS) {
      lines.push(`User-agent: ${bot}`, "Allow: /", "Disallow: /api/", "Disallow: /*?_rsc=", "");
    }
    lines.push(
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      `# LLM guide: ${SITE_URL}/llms.txt`,
      `# Full content: ${SITE_URL}/llms-full.txt`,
    );
  } else {
    lines.push("User-agent: *", "Disallow: /");
  }
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
