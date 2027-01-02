// Stops a production build that would hide the site from search engines:
// robots.txt closed to Googlebot or *, or a core page marked noindex.
import fs from "node:fs";
import path from "node:path";

const live =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
if (!live) {
  console.log("[seo-guard] skipped, not a production build");
  process.exit(0);
}

// A local build keeps its files in .next/server/app, a Vercel build in .next/output.
const NEXT = path.join(process.cwd(), ".next");
const first = (...files) => files.map((f) => path.join(NEXT, f)).find((f) => fs.existsSync(f));
const errors = [];

const robotsFile = first("output/static/robots.txt", "server/app/robots.txt.body");
if (!robotsFile) {
  console.error("[seo-guard] build stopped: robots.txt not found in the build output");
  process.exit(1);
}
const robots = fs.readFileSync(robotsFile, "utf8");
let agents = [];
let inRules = false;
for (const raw of robots.split("\n")) {
  const line = raw.replace(/#.*/, "").trim();
  const [key, ...rest] = line.split(":");
  const value = rest.join(":").trim();
  if (/^user-agent$/i.test(key)) {
    if (inRules) agents = [];
    inRules = false;
    agents.push(value.toLowerCase());
  } else if (/^(dis)?allow$/i.test(key)) {
    inRules = true;
    if (/^disallow$/i.test(key) && /^\/\*?$/.test(value))
      for (const a of agents)
        if (a === "*" || a === "googlebot") errors.push(`robots.txt disallows / for ${a}`);
  }
}

const core = fs
  .readFileSync("resources/docs/seo/sitemap-urls.txt", "utf8")
  .split("\n")
  .map((l) => l.trim().replace(/^https?:\/\/[^/]+/, ""))
  .filter((u) => u && !/^\/(health-library|answers)\/./.test(u));
for (const url of core) {
  const name = url === "/" ? "index" : url.slice(1, -1);
  const file = first(
    `output/functions/${name}.prerender-fallback.html`,
    `output/static/${name}.html`,
    `server/app/${name}.html`,
  );
  if (!file) errors.push(`${url} was not built`);
  else if (/<meta[^>]+name="robots"[^>]+noindex/i.test(fs.readFileSync(file, "utf8")))
    errors.push(`${url} is noindex`);
}

if (errors.length) {
  console.error(`[seo-guard] build stopped:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`[seo-guard] robots.txt open, ${core.length} core pages indexable`);
