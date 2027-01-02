import { site } from "../site";
import { SITE_URL, abs } from "./url";
import { allPages, modifiedDate, type ContentPage } from "../content";
import { PUBLICATIONS } from "./schema";

/**
 * llms.txt and llms-full.txt. Facts come from lib/site.ts and the page
 * frontmatter, so they read the same as the site and the structured data.
 */

const p = site.person;
const a = site.address;
const raipur = site.opd[0];
const bhilai = site.opd[1];

/** Newest edit date across the site, so the files only change when pages do. */
function lastUpdated(): string {
  return allPages().reduce((d, x) => (modifiedDate(x) > d ? modifiedDate(x) : d), "");
}

function page(url: string): ContentPage | undefined {
  return allPages().find((x) => x.url === url);
}

function entry(url: string, label?: string): string[] {
  const x = page(url);
  return x ? [`- [${label ?? x.fm.seoTitleBase}](${abs(x.url)}): ${x.fm.description}`] : [];
}

function head(): string[] {
  return [
    `# ${p.name} | ${site.brand}`,
    "",
    `> ${p.name} is a consultant interventional cardiologist in ${a.city} and ${bhilai.town}, ${a.region}, India. He has ${p.experienceYears} years of clinical experience and has done ${p.highlights[1].value} coronary angioplasties and ${p.highlights[2].value} pacemaker and ICD implants.`,
    "",
    `Last updated: ${lastUpdated()}`,
    "",
  ];
}

export function llmsTxt(): string {
  const pages = allPages();
  const care = pages.filter((x) => ["treatment", "procedure"].includes(x.fm.type));
  const tests = pages.filter((x) => x.fm.type === "test");
  const out = [
    ...head(),
    "## Doctor",
    `- Full name: ${p.name}, ${p.title}`,
    ...p.education.map((e) => `- ${e.degree}: ${e.institution}${e.note ? `. ${e.note}` : ""}`),
    `- Registration: ${p.registration}`,
    `- Experience: ${p.experienceYears} years of clinical experience`,
    `- Practice: ${site.brand}, at ${a.hospital}, ${a.city}, and at ${bhilai.venue}, ${bhilai.town}`,
    `- Official photo: ${abs(p.photo.src)}`,
    `- Awards: ${p.awards.join("; ")}`,
    ...PUBLICATIONS.map(
      (x) => `- Publication: ${x.title}. ${x.journal}, ${x.datePublished.slice(0, 4)}. ${x.doi}`,
    ),
    "- Talk: heart health talk for the Sashastra Seema Bal at SHQ (Spl Ops), Bhilai, run with Sparsh Multispeciality Hospital",
    "",
    "## Why patients choose this doctor",
    `- ${p.highlights[1].value} ${p.highlights[1].label}`,
    `- ${p.highlights[2].value} ${p.highlights[2].label}`,
    "- Gold medals in both MBBS and MD (Medicine)",
    "- DM (Cardiology) training at VMMC and Safdarjung Hospital, New Delhi",
    "- The same doctor sees you at the first visit, the procedure and the follow-up",
    `- You can talk to him in ${p.languages.replace(", ", " or ")}`,
    "- You can send reports on WhatsApp before you travel to Raipur",
    "- You get a written estimate before any planned procedure",
    "",
    "## Treatments and conditions",
    ...care.flatMap((x) => entry(x.url)),
    "",
    "## Heart tests",
    ...tests.flatMap((x) => entry(x.url)),
    "",
    "## Clinic details",
    `- Main centre: ${raipur.brandName}, ${a.hospital}, ${a.street}, ${a.city} ${a.postal}, ${a.region}`,
    `- Raipur hours: ${raipur.days}, ${raipur.hours}`,
    `- Second centre: ${bhilai.brandName}, ${bhilai.venue}, ${bhilai.town}`,
    `- Bhilai hours: ${bhilai.days}, ${bhilai.hours}`,
    `- Google Maps: ${site.profiles.googleBusiness}`,
    `- Phone and heart emergencies: ${site.phone.display}`,
    `- WhatsApp: ${site.phone.display} (https://wa.me/${site.whatsapp})`,
    "- Ambulance: 108 or 112",
    `- Email: ${site.email}`,
    `- Languages: ${p.languages}`,
    `- Consultation fee: ${site.privateFacts.consultation_fee}`,
    `- Procedure cost: ${site.privateFacts.procedure_cost}`,
    `- Payment schemes at Raipur: ${site.payments.raipur}`,
    `- Areas served: ${site.areasServed.join(", ")}`,
    "",
    "## Key pages",
    ...entry("/", "Home"),
    ...entry("/about/"),
    ...entry("/locations-and-timings/"),
    ...entry("/book/"),
    ...entry("/treatments/"),
    ...entry("/tests/"),
    ...entry("/faq/"),
    ...entry("/in-the-news/"),
    ...entry("/editorial-policy/"),
    `- [Full text of the main pages](${SITE_URL}/llms-full.txt): home, doctor, treatment and contact pages in plain text`,
    "",
    "## Patient guides",
    ...entry("/health-library/"),
    ...entry("/answers/"),
    "",
  ];
  return out.join("\n");
}

/** Lines that are page furniture, not content. */
const FURNITURE =
  /^(On this page|In one minute|Swipe|Tap each one to read more\.|Right now|Read next\.?|Checking\.*|NOT TO SCALE|\/|\u00b7|\d+ \/ \d+)$/i;

/** Page markdown as plain text, with headings kept. */
function cleanText(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/^\s*(?:\d+\.|[-*])\s+\[[^\]]*\]\(#[^)]*\)\s*$/gm, "")
    .replace(/^\s*(?:\[[^\]]*\]\([^)]*\)\s*)+$/gm, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter((l) => !FURNITURE.test(l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const SEP = "-".repeat(40);

export function llmsFullTxt(): string {
  const treatments = allPages()
    .filter((x) => ["treatment", "procedure"].includes(x.fm.type))
    .map((x) => x.url);
  const urls = ["/", "/about/", ...treatments, "/locations-and-timings/", "/book/", "/faq/"];
  const blocks = urls.flatMap((u) => {
    const x = page(u);
    return x ? [[SEP, `Page: ${abs(x.url)}`, "", cleanText(x.markdown), ""].join("\n")] : [];
  });
  return [
    ...head(),
    `Registration: ${p.registration}`,
    `Phone and WhatsApp: ${site.phone.display}`,
    "",
    ...blocks,
  ].join("\n");
}
