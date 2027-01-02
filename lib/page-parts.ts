import { site } from "./site";
import { allPages, type ContentPage } from "./content";
import images from "./generated/images.json";

/**
 * Parts added to the stored page markup at build time, so every page of a
 * kind gets them without hand edits: image sizes, the "who and where" line,
 * the review line on articles, the related treatment link, and links to new
 * pages on their hub.
 */

type Dim = { w: number; h: number; v?: number[] };
const IMAGES = images as Record<string, Dim>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** width, height and smaller WebP versions for each local photo. */
function sizeImages(html: string): string {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    const d = src ? IMAGES[src] : undefined;
    if (!src || !d) return tag;
    let add = "";
    if (!/\swidth=/.test(tag)) add += ` width="${d.w}" height="${d.h}" data-dim`;
    if (d.v?.length && !/\ssrcset=/.test(tag)) {
      const name = src.replace(/^\/images\//, "").replace(/\.\w+$/, "");
      const set = d.v.map((w) => `/images/r/${name}-${w}.webp ${w}w`).join(", ");
      add += ` srcset="${set}" sizes="(max-width: 700px) 92vw, 600px"`;
    }
    return add ? tag.replace(/^<img/, `<img${add}`) : tag;
  });
}

/** Who treats you and where, under the hero buttons of a test or treatment. */
function whoWhere(html: string): string {
  const main = site.opd[0];
  const line =
    `<p class="swho"><b>${site.person.name}</b>, ${site.person.title}<br>` +
    `${site.address.hospital}, ${site.address.city}. ${main.days}, ${main.hours}</p>`;
  const hero = html.indexOf('class="shero"');
  const ctas = hero === -1 ? -1 : html.indexOf('<div class="ctas', hero);
  const end = ctas === -1 ? -1 : html.indexOf("</div>", ctas);
  return end === -1 ? html : `${html.slice(0, end + 6)}${line}${html.slice(end + 6)}`;
}

/** Practical details beside the closing booking buttons. */
function visitLine(html: string): string {
  const line =
    `<p class="cx-info">${esc(site.address.hospital)}, ${esc(site.address.street)}, ` +
    `${site.address.city} ${site.address.postal}. ${site.opd[0].days}, ${site.opd[0].hours}. ` +
    `${site.person.languages.replace(", ", " and ")} spoken.</p>`;
  return html.replace('<p class="cx-em">', `${line}<p class="cx-em">`);
}

/** The treatment or test page an article belongs to. */
function relatedCare(page: ContentPage, html: string): ContentPage | undefined {
  const care = (u: string | undefined) =>
    allPages().find((x) => x.url === u && ["treatment", "procedure", "test"].includes(x.fm.type));
  const links = [...html.matchAll(/href="(\/(?:treatments|tests)\/[a-z0-9-]+\/)"/g)].map((m) => m[1]);
  return (
    care(page.fm.pillarPage) ??
    care(links.find((u) => u.startsWith("/treatments/"))) ??
    care(links[0])
  );
}

function articleFoot(page: ContentPage, html: string): string {
  const p = site.person;
  const review = page.fm.reviewer
    ? `<p class="revby">Medically reviewed by <a href="/about/">${p.name}</a>, ${p.qualifications}, ` +
      `Reg. No. ${p.registrationNumber}. Reviewed on <time datetime="${page.fm.lastReviewed}">` +
      `${longDate(page.fm.lastReviewed)}</time>.</p>`
    : "";
  const care = relatedCare(page, html);
  const related = care
    ? `<p class="reltx">Related ${care.fm.type === "test" ? "test" : "treatment"}: ` +
      `<a href="${care.url}">${esc(care.fm.seoTitleBase)}</a></p>`
    : "";
  const foot = review + related;
  const hidden = /<p class="sr"><span class="sr">Medically reviewed by[^<]*<\/span><\/p>/;
  if (hidden.test(html)) return html.replace(hidden, foot);
  const answer = /<p class="adisc-m">[\s\S]*?<\/p>/;
  if (answer.test(html)) return html.replace(answer, (m) => m + foot);
  const end = html.lastIndexOf("</article>");
  return end === -1 ? html + foot : html.slice(0, end) + foot + html.slice(end);
}

/** Pages a hub does not list yet, so a new page is linked as soon as it exists. */
function hubRest(page: ContentPage, html: string): string {
  const missing = allPages().filter(
    (x) => x.url !== page.url && x.url.startsWith(page.url) && !html.includes(`href="${x.url}"`),
  );
  if (!missing.length) return html;
  const items = missing.map((x) => `<li><a href="${x.url}">${esc(x.fm.h1)}</a></li>`).join("");
  return `${html}<section class="sec wrap refs"><h2>More in this section</h2><ul>${items}</ul></section>`;
}

export function withPageParts(page: ContentPage, html: string): string {
  let out = html;
  const t = page.fm.type;
  if (t === "test" || t === "treatment" || t === "procedure") out = whoWhere(out);
  if (t === "post") out = articleFoot(page, out);
  else if (t !== "legal") out = visitLine(out);
  if (t === "hub") out = hubRest(page, out);
  return sizeImages(out);
}
