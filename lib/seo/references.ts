/**
 * Shared reader for resources/docs/seo/references.json - the same file the
 * extractor uses to inject Sources blocks, so the visible list and the
 * JSON-LD `citation` can never drift apart.
 */
import fs from "node:fs";
import path from "node:path";

type RefsFile = {
  shared: Record<string, { name: string; url: string }>;
  pages: Record<string, { refs?: string[]; tables?: unknown[] }>;
};

let cache: RefsFile | null = null;

function load(): RefsFile {
  if (!cache) {
    cache = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), "resources", "docs", "seo", "references.json"),
        "utf8",
      ),
    ) as RefsFile;
  }
  return cache;
}

/** Fully-qualified citation objects for a page, or [] when it has none. */
export function referenceUrls(pageUrl: string): { "@type": string; name: string; url: string }[] {
  const f = load();
  const keys = f.pages[pageUrl]?.refs ?? [];
  return keys
    .map((k) => f.shared[k])
    .filter(Boolean)
    .map((r) => ({ "@type": "CreativeWork", name: r.name, url: r.url }));
}
