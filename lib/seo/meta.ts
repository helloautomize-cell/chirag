/**
 * Title/description helpers (kit M7 S6.10). Titles stay at 60 chars or fewer
 * after the suffix; descriptions are trimmed to 120 to 160 chars at a
 * sentence boundary. Use these for any page added after launch instead of
 * hand-measuring strings.
 */

const SUFFIX = " | Chirag Heart Care";
const TITLE_MAX = 60;
const DESC_MIN = 120;
const DESC_MAX = 160;

/** Pick the longest title that fits within 60 chars including the suffix. */
export function seoTitle(...variants: string[]): string {
  const budget = TITLE_MAX - SUFFIX.length;
  const fit = variants.filter((v) => v.length <= budget);
  const base = fit.length ? fit.reduce((a, b) => (b.length > a.length ? b : a)) : variants[variants.length - 1].slice(0, budget).trimEnd();
  return base + SUFFIX;
}

/** Trim a description to <=160 chars at a sentence boundary; never mid-word. */
export function fitDescription(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= DESC_MAX) return t;
  // Prefer a sentence boundary within 120-160, else the last before 160.
  const slice = t.slice(0, DESC_MAX + 1);
  const boundary = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("! "),
  );
  let out = boundary >= DESC_MIN ? slice.slice(0, boundary + 1) : slice;
  if (out.length > DESC_MAX) out = out.slice(0, DESC_MAX);
  if (!/[.!?]$/.test(out)) {
    const lastSpace = out.lastIndexOf(" ");
    out = (lastSpace > DESC_MIN ? out.slice(0, lastSpace) : out).replace(/[,;:\s]+$/, "") + ".";
  }
  return out;
}
