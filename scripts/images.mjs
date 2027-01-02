// Writes lib/generated/images.json (size of each photo) and smaller WebP
// versions in public/images/r/. Run `npm run images` after adding photos.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "images");
const OUT = path.join(ROOT, "r");
const WIDTHS = [480, 800, 1200];
const MIN_WIDTH = 760;
const result = {};

async function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p !== OUT && e.name !== "brand") await walk(p);
    } else if (/\.(jpe?g|png|webp)$/i.test(e.name)) {
      const rel = path.relative(ROOT, p).split(path.sep).join("/");
      const meta = await sharp(p).metadata();
      const entry = { w: meta.width, h: meta.height };
      if (meta.width >= MIN_WIDTH && !/^og-/.test(rel)) {
        const widths = WIDTHS.filter((w) => w < meta.width);
        if (!widths.includes(1200) && meta.width < 1200) widths.push(meta.width);
        entry.v = widths;
        for (const w of widths) {
          const to = path.join(OUT, `${rel.replace(/\.\w+$/, "")}-${w}.webp`);
          if (fs.existsSync(to)) continue;
          fs.mkdirSync(path.dirname(to), { recursive: true });
          await sharp(p).resize({ width: w }).keepMetadata().webp({ quality: 76 }).toFile(to);
        }
      }
      result[`/images/${rel}`] = entry;
    }
  }
}

await walk(ROOT);
const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync("lib/generated/images.json", `${JSON.stringify(sorted, null, 1)}\n`);
console.log(`[images] ${Object.keys(sorted).length} photos`);
