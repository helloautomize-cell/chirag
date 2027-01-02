import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";

/**
 * Content pipeline: reads resources/content/**\/*.md, validates frontmatter
 * with Zod, renders the body to server HTML through remark/rehype, and
 * produces the plain-text and markdown variants used by llms files and the
 * .md mirrors. [CONFIRM...] markers become yellow chips in development and
 * are stripped entirely in production.
 */

const CONTENT_ROOT = path.join(process.cwd(), "resources", "content");

/* ------------------------------------------------------------------ */
/* Frontmatter                                                         */
/* ------------------------------------------------------------------ */

const faqSchema = z.object({ q: z.string().min(1), a: z.string().min(1) });

const frontmatterSchema = z.object({
  title: z.string().min(1),
  seoTitleBase: z.string().min(1),
  h1: z.string().min(1),
  url: z.string().regex(/^\/(|.*\/)$/),
  type: z.enum([
    "home",
    "doctor",
    "legal",
    "contact",
    "faq",
    "hub",
    "post",
    "test",
    "treatment",
    "procedure",
  ]),
  description: z.string().min(1),
  redirectFrom: z.array(z.string()).default([]),
  ogImage: z.string().min(1),
  reviewer: z.string().optional(),
  lastReviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Last edit to the page itself, when later than the medical review. */
  lastModified: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  /** Publication (= doctor approval) date; answer pages carry it here. */
  datePublished: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  /** Main treatment/test page an answer page belongs to. */
  pillarPage: z.string().optional(),
  previewFile: z.string().optional(),
  wordCount: z.number().int().positive(),
  faqs: z.array(faqSchema).default([]),
});

export type PageType = z.infer<typeof frontmatterSchema>["type"];
export type Frontmatter = z.infer<typeof frontmatterSchema>;

export interface ContentPage {
  /** Path of the markdown file, relative to resources/content. */
  file: string;
  fm: Frontmatter;
  /** Canonical path with trailing slash, e.g. "/tests/ecg/". */
  url: string;
  /** URL path segments, e.g. ["tests", "ecg"]. "/" -> []. */
  slug: string[];
  /** Body rendered to HTML (CONFIRM transformed per environment). */
  html: string;
  /** Body as plain text, single line: for llms-full.txt and word counts. */
  text: string;
  /** Body as clean markdown: for the <path>.md mirror. */
  markdown: string;
  /** ISO date of first publication, parsed from the body (posts only). */
  datePublished?: string;
  /** Counted words in the plain-text body. */
  bodyWords: number;
}

/* ------------------------------------------------------------------ */
/* Markdown -> HTML                                                    */
/* ------------------------------------------------------------------ */

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify);

const CONFIRM_RE = /\[CONFIRM[^\]]*\]/g;
const isDev = process.env.NODE_ENV !== "production";

function transformConfirm(html: string): string {
  if (isDev) {
    return html.replace(
      CONFIRM_RE,
      '<span class="confirm" title="awaiting client confirmation">CONFIRM</span>',
    );
  }
  // Production: markers are removed; the sentence itself stays.
  return html.replace(CONFIRM_RE, "").replace(/[ \t]{2,}/g, " ");
}

function renderHtml(markdownBody: string): string {
  const html = processor.processSync(markdownBody).toString();
  return transformConfirm(html);
}

/* ------------------------------------------------------------------ */
/* Markdown -> plain text / clean markdown                             */
/* ------------------------------------------------------------------ */

/** Strip markdown syntax to a single line of plain text (llms-full.txt). */
export function mdToText(md: string): string {
  let t = md;
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ""); // images
  t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // links -> label
  t = t.replace(/<!--[\s\S]*?-->/g, ""); // comments
  t = t.replace(/{{[\s\S]*?}}/g, ""); // {{...}}
  t = t.replace(CONFIRM_RE, ""); // [CONFIRM ...]
  t = t.replace(/^#{1,6}\s+/gm, ""); // headings
  t = t.replace(/^\s*>\s?/gm, ""); // blockquotes
  t = t.replace(/^\s*[-*+]\s+/gm, ""); // bullets
  t = t.replace(/^\s*\d+\.\s+/gm, ""); // ordered lists
  t = t.replace(/\*\*([^*]*)\*\*/g, "$1"); // bold
  t = t.replace(/\*([^*]*)\*/g, "$1"); // italics
  t = t.replace(/`([^`]*)`/g, "$1"); // code
  t = t.replace(/\|/g, " "); // table pipes (none today, defensive)
  t = t.replace(/[ \t]+/g, " ");
  t = t.replace(/\s*\n\s*/g, " ");
  return t.trim();
}

/** Markdown for the .md mirror: strip CONFIRM markers (crawl artifact). */
function mdMirror(md: string): string {
  return md
    .replace(CONFIRM_RE, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +\n/g, "\n")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Loader                                                              */
/* ------------------------------------------------------------------ */

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

/** "First published 13 April 2026" -> "2026-04-13" (posts carry this line). */
function publishedFromBody(body: string): string | undefined {
  const m = body.match(/First published (\d{1,2}) ([A-Za-z]+) (\d{4})/);
  if (!m) return undefined;
  const month = MONTHS[m[2].toLowerCase()];
  if (!month) return undefined;
  return `${m[3]}-${month}-${m[1].padStart(2, "0")}`;
}

function collect(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

/** Canonical page order = resources/docs/seo/sitemap-urls.txt. */
function sitemapOrder(): string[] {
  try {
    const raw = fs.readFileSync(
      path.join(process.cwd(), "resources", "docs", "seo", "sitemap-urls.txt"),
      "utf8",
    );
    return raw
      .split("\n")
      .map((l) => l.trim().replace(/^https?:\/\/[^/]+/, ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

/** Date the page last changed: the later of its edit and review dates. */
export function modifiedDate(p: ContentPage): string {
  const m = p.fm.lastModified;
  return m && m > p.fm.lastReviewed ? m : p.fm.lastReviewed;
}

let cache: ContentPage[] | null = null;

export function allPages(): ContentPage[] {
  if (cache) return cache;
  const files = collect(CONTENT_ROOT);
  const order = sitemapOrder();
  const pages = files.map((file) => {
    const raw = fs.readFileSync(file, "utf8");
    const { data, content } = matter(raw);
    const fm = frontmatterSchema.parse(data);
    const url = fm.url;
    const slug = url.split("/").filter(Boolean);
    const text = mdToText(content);
    const page: ContentPage = {
      file: path.relative(CONTENT_ROOT, file),
      fm,
      url,
      slug,
      html: renderHtml(content),
      text,
      markdown: mdMirror(content),
      datePublished: fm.datePublished ?? publishedFromBody(content),
      bodyWords: text.split(/\s+/).filter(Boolean).length,
    };
    return page;
  });
  const rank = (u: string) => {
    const i = order.indexOf(u);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  pages.sort((a, b) => rank(a.url) - rank(b.url) || a.url.localeCompare(b.url));
  cache = pages;
  return pages;
}

export function getPage(url: string): ContentPage | undefined {
  const u = url.endsWith("/") || url === "/" ? url : `${url}/`;
  return allPages().find((p) => p.url === u);
}

/** The .md mirror path for a page: "/" -> "/index.md", "/tests/ecg/" -> "/tests/ecg.md". */
export function mdPath(url: string): string {
  return url === "/" ? "/index.md" : `${url.slice(0, -1)}.md`;
}
