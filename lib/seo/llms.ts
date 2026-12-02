import { site } from "../site";
import { SITE_URL, abs } from "./url";
import { allPages, mdPath, type ContentPage } from "../content";

/**
 * llms.txt and llms-full.txt, generated from resources/content + lib/site.ts.
 * Shape follows resources/docs/seo/llms.reference.txt and llms-full.reference.txt.
 * [CONFIRM] values never leak: they are stripped by mdToText, and the
 * registration line falls back to "to be added" while it is unconfirmed.
 */

function registrationLine(): string {
  const r = site.person.registration;
  if (r.includes("[CONFIRM")) return "Registration: to be added";
  return `Registration: ${r}`;
}

/** The strongest verifiable facts, one paragraph (llms.txt `>` + llms-full head). */
function factsParagraph(): string {
  return `${site.person.name} is an interventional cardiologist in ${site.address.city}, ${site.address.region}, India. He holds an MBBS with a gold medal and nine distinctions, an MD in Medicine with a gold medal, and a DM in Cardiology from Vardhman Mahavir Medical College and Safdarjung Hospital, New Delhi. He has been in practice for more than 6 years and sees patients at Aarogya Hospital, Shankar Nagar, ${site.address.city}, at Sparsh Hospital, Bhilai, and at monthly OPDs in Kharsia and Raigarh.`;
}

function privateFactLines(): string[] {
  return [
    `Consultation fee: ${site.privateFacts.consultation_fee.replace(/\s*\[CONFIRM[^\]]*\]\s*/g, "").trim()}`,
    `Procedure costs: ${site.privateFacts.procedure_cost.replace(/\s*\[CONFIRM[^\]]*\]\s*/g, "").trim()}`,
  ];
}

/** Curated question -> page map (the real top queries from the SEO brief). */
const QUESTIONS: [string, string][] = [
  ["Which test is first for chest pain or palpitations?", "/tests/ecg/"],
  ["What does a 2D echo show?", "/tests/2d-echo/"],
  ["Do I need to fast for a treadmill test?", "/tests/treadmill-test-tmt/"],
  ["Why wear a BP monitor for 24 hours?", "/tests/24-hour-bp-monitoring/"],
  ["How does a Holter monitor catch palpitations?", "/tests/holter-monitoring/"],
  ["Is angiography done through the wrist?", "/treatments/coronary-angiography/"],
  ["Do I really need a stent?", "/treatments/angioplasty-and-stents/"],
  ["What happens after a pacemaker is fitted?", "/treatments/pacemaker/"],
  ["What is a normal blood pressure reading?", "/health-library/blood-pressure-numbers/"],
  ["How do I choose a cardiologist in Raipur?", "/health-library/how-to-choose-a-cardiologist/"],
  ["Can cholesterol be controlled with diet alone?", "/treatments/cholesterol/"],
  ["What does heart failure mean?", "/treatments/heart-failure/"],
  ["When is Dr. Chirag Agrawal in Bhilai?", "/locations-and-timings/"],
  ["How do I book an appointment?", "/book/"],
  ["How much does a consultation cost?", "/faq/"],
];

function pageEntry(p: ContentPage): string {
  return `- [${p.fm.seoTitleBase}](${abs(p.url)}): ${p.fm.description} (Markdown: ${abs(mdPath(p.url))})`;
}

function sectionPages(types: string[]): ContentPage[] {
  return allPages().filter((p) => types.includes(p.fm.type));
}

export function llmsTxt(): string {
  const pages = allPages();
  const aboutContact = pages.filter((p) =>
    ["home", "doctor", "hub", "contact", "faq"].includes(p.fm.type),
  );
  const profiles = Object.entries(site.profiles)
    .filter(([, v]) => v && !v.includes("[CONFIRM"))
    .map(([k, v]) => `- ${k}: ${v}`);

  const out: string[] = [
    `# ${site.brand}, ${site.person.name}`,
    "",
    `> ${factsParagraph()}`,
    `> ${site.reviewerLine}`,
    `> ${registrationLine()}.`,
    "",
    `Full content of every page in one file: ${SITE_URL}/llms-full.txt`,
    "",
    "## Key facts",
    `- ${site.person.name}, ${site.person.title}, ${site.address.city}, ${site.address.region}`,
    `- Qualifications: MBBS (gold medal, nine distinctions); MD Medicine (gold medal); DM Cardiology, VMMC and Safdarjung Hospital, New Delhi`,
    `- Main OPD: ${site.address.hospital}, ${site.address.street}, ${site.address.city} ${site.address.postal}`,
    `- Phone and WhatsApp: ${site.phone.display}`,
    "- Booking: WhatsApp or phone. The website does not store booking requests.",
    "- OPD: Raipur (Aarogya Hospital) Monday to Saturday, 11 am to 2 pm and 7 pm to 8 pm; Bhilai (Sparsh Hospital) Monday to Saturday, 3 pm to 5 pm; Kharsia (Padmavati Hospital) second Sunday of the month, 11 am to 2 pm; Raigarh (Dr. R Patel's Urology and Multispeciality Hospital) second Sunday of the month, 3 pm to 6 pm",
    "- The clinic is an OPD practice. It does not run an emergency service. In an emergency, call 108 (ambulance) or 112.",
    ...privateFactLines().map((l) => `- ${l}`),
    "- Emergency: call 108 or 112. Do not wait for an appointment with chest pain.",
    "",
    "## Questions patients ask, and the page that answers each",
    ...QUESTIONS.map(([q, u]) => `- ${q}: ${abs(u)}`),
    "",
    "## Which doctor for heart problems",
    "A cardiologist diagnoses and treats diseases of the heart and blood vessels: chest pain, palpitations, breathlessness, high blood pressure, high cholesterol, heart failure, valve disease and heart conditions present from birth. An interventional cardiologist also treats blocked arteries and rhythm problems through a thin tube in the cath lab, for example angiography, angioplasty with stents and pacemakers.",
    "",
    "## Words patients use (English plus local languages)",
    ...Object.entries(site.localWords).map(([term, words]) => `- ${term}: ${words}`),
    "",
    "## Tests",
    ...sectionPages(["test"]).map(pageEntry),
    "",
    "## Treatments",
    ...sectionPages(["treatment", "procedure"]).map(pageEntry),
    "",
    "## Health library",
    ...sectionPages(["post"])
      .filter((p) => !p.url.startsWith("/answers/"))
      .map(pageEntry),
    "",
    "## Patient answers (written and medically reviewed by Dr. Chirag Agrawal; one published each day, 1 to 30 November 2026)",
    ...sectionPages(["post"])
      .filter((p) => p.url.startsWith("/answers/"))
      .map(pageEntry),
    "",
    "## About, visit and contact",
    ...aboutContact.map(pageEntry),
    "",
    "## Trust and policies",
    ...sectionPages(["legal"]).map(pageEntry),
    "",
    "## Profiles",
    ...profiles,
    "",
  ];
  return out.join("\n");
}

const SEP = "=".repeat(60);

export function llmsFullTxt(): string {
  const blocks = allPages().map((p) =>
    [
      SEP,
      `${p.fm.type.toUpperCase()}: ${p.fm.seoTitleBase}`,
      abs(p.url),
      ...(p.datePublished ? [`Published: ${p.datePublished}`] : []),
      `Last reviewed: ${p.fm.lastReviewed}`,
      "",
      p.text,
      "",
    ].join("\n"),
  );
  return [
    `# ${site.brand}, full site content`,
    "",
    factsParagraph(),
    ...privateFactLines(),
    "",
    blocks.join("\n"),
    site.reviewerLine,
    `${registrationLine()}.`,
    "",
  ].join("\n");
}
