import fs from "node:fs";
import path from "node:path";

/**
 * Reads the extracted approved-preview markup produced by
 * scripts/extract-preview.mjs. Server-only: files are read at build time
 * while the catch-all route prerenders.
 */
export interface PreviewDoc {
  url: string;
  /** preview's data-solid flag: header solid from the start (no dark hero). */
  solid: boolean;
  html: string;
  css: string;
  defs: string;
  script: string;
}

const DIR = path.join(process.cwd(), "lib", "generated", "pages");
const cache = new Map<string, PreviewDoc | undefined>();

export function previewFor(url: string): PreviewDoc | undefined {
  if (cache.has(url)) return cache.get(url);
  const key =
    url === "/"
      ? "index"
      : url.replace(/^\//, "").replace(/\/$/, "").replace(/\//g, "__");
  let doc: PreviewDoc | undefined;
  try {
    doc = JSON.parse(
      fs.readFileSync(path.join(DIR, `${key}.json`), "utf8"),
    ) as PreviewDoc;
  } catch {
    doc = undefined;
  }
  cache.set(url, doc);
  return doc;
}
