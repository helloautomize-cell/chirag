import type { Graph } from "schema-dts";
import { site } from "../site";
import { SITE_URL, abs } from "./url";
import type { ContentPage } from "../content";
import { allPages, modifiedDate } from "../content";
import { previewFor } from "../preview";
import { referenceUrls } from "./references";

/**
 * One JSON-LD @graph per page. WebSite + Organization come first on every
 * page, then the page node, stub (or full) clinic + physician nodes, and the
 * page-type extras: procedure, article, FAQ and breadcrumb. Built to match
 * resources/docs/seo/jsonld/<slug>.json exactly. Facts that are unknown or
 * marked [CONFIRM] are omitted, never emitted empty (kit M7 S5.3).
 */

type Node = Record<string, unknown>;

const IDS = {
  website: `${SITE_URL}/#website`,
  organization: `${SITE_URL}/#organization`,
  clinic: `${SITE_URL}/#clinic`,
  physician: `${SITE_URL}/#dr-chirag-agrawal`,
  photo: `${SITE_URL}/#doctor-photo`,
} as const;

const LOGO = abs("/images/brand/chirag-logo.svg");
const PROFILES = [
  site.profiles.facebook,
  site.profiles.instagram,
  site.profiles.googleBusiness,
].filter(
  (p) => p && !p.includes("[CONFIRM"),
);

/* Registry homepages are not profiles of the doctor, so they stay out of
   sameAs. The registration number sits in `identifier` with its council. */

/* Public professional profiles - physician sameAs only, not clinic/org.
   ORCID 0009-0008-6836-7470 verified against the EHJ Case Reports paper. */
const ORCID_URL = "https://orcid.org/0009-0008-6836-7470";
const PHYSICIAN_SAMEAS = [
  ORCID_URL,
];

/* Ways to pay, as written on /book/. No price band: the site shows no fee. */
const PAYMENT_ACCEPTED = "Cash, card, UPI";
const CURRENCIES = "INR";

/** Canonical Maps URL from the GBP CID inside site.mapsPlaceId. */
const MAPS_CID = (() => {
  const hex = site.mapsPlaceId.split(":")[1]?.replace(/^0x/i, "");
  const cid = hex ? BigInt(`0x${hex}`).toString() : "";
  return cid ? `https://www.google.com/maps?cid=${cid}` : "";
})();

/* Main-OPD hours -> OpeningHoursSpecification (site.weekly is Mon-first). */
const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const toHM = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** One specification per OPD session at a centre, from site.opd. */
function opdHours(id: string) {
  const opd = site.opd.find((o) => o.id === id);
  if (!opd) return [];
  const days = DAY_NAMES.filter((_, i) => opd.weekly[i] === 1);
  return opd.sessions.map(([opens, closes]) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days,
    opens: toHM(opens),
    closes: toHM(closes),
  }));
}
const OPD_SPEC = opdHours("raipur");

/* The clinic's host hospital plus every satellite-OPD hospital. */
const AFFILIATIONS = [
  {
    "@type": "Hospital",
    name: site.address.hospital,
    url: "https://www.aarogyahospitalraipur.com/",
  },
  ...site.opd
    .filter((o) => o.id !== "raipur")
    .map((o) => ({
      "@type": "Hospital",
      name: o.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: o.town,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
    })),
];

/* Every town with an OPD (Raipur and Bhilai). */
const OPD_TOWNS = Array.from(new Set(site.opd.map((o) => o.town)));

const AREAS_SERVED = site.areasServed.map((name) => ({
  "@type": name === site.address.region ? "State" : "City",
  name,
}));

/* Peer-reviewed publications verified via ORCID 0009-0008-6836-7470 -
   emitted as ScholarlyArticle nodes on /about/. */
export const PUBLICATIONS = [
  {
    title:
      "Accidental cannulation of amoebic liver abscess during pericardiocentesis: a case report",
    authors: "Somil Verma, Chirag Agrawal, Puneet Gupta, Anunay Gupta",
    journal: "European Heart Journal: Case Reports",
    datePublished: "2024-09-19",
    doi: "https://doi.org/10.1093/ehjcr/ytae482",
  },
  {
    title:
      "Cardiac tamponade secondary to ruptured amoebic liver abscess",
    authors:
      "Abhinav Aggarwal, Chirag Agrawal, Vaibhav Kumar Mishra, S Shrishakumar, A Malik, L Diva, A H Ansari, D Kumar",
    journal: "BMJ Case Reports",
    datePublished: "2025-09-01",
    doi: "https://doi.org/10.1136/bcr-2025-267813",
  },
];

/* Entity linking: Wikipedia articles matching each medical page's subject. */
const WIKIPEDIA: Record<string, string> = {
  "/tests/ecg/": "https://en.wikipedia.org/wiki/Electrocardiography",
  "/tests/2d-echo/": "https://en.wikipedia.org/wiki/Echocardiography",
  "/tests/color-doppler/": "https://en.wikipedia.org/wiki/Doppler_echocardiography",
  "/tests/holter-monitoring/": "https://en.wikipedia.org/wiki/Holter_monitor",
  "/tests/24-hour-bp-monitoring/": "https://en.wikipedia.org/wiki/Ambulatory_blood_pressure",
  "/tests/treadmill-test-tmt/": "https://en.wikipedia.org/wiki/Cardiac_stress_test",
  "/treatments/coronary-angiography/": "https://en.wikipedia.org/wiki/Coronary_catheterization",
  "/treatments/angioplasty-and-stents/": "https://en.wikipedia.org/wiki/Percutaneous_coronary_intervention",
  "/treatments/heart-attack-care/": "https://en.wikipedia.org/wiki/Percutaneous_coronary_intervention",
  "/treatments/pacemaker/": "https://en.wikipedia.org/wiki/Artificial_cardiac_pacemaker",
  "/treatments/icd-and-crt/": "https://en.wikipedia.org/wiki/Implantable_cardioverter-defibrillator",
  "/treatments/eps-and-rfa/": "https://en.wikipedia.org/wiki/Cardiac_electrophysiology",
  "/treatments/tavi/": "https://en.wikipedia.org/wiki/Transcatheter_aortic_valve_replacement",
  "/treatments/high-blood-pressure/": "https://en.wikipedia.org/wiki/Hypertension",
  "/treatments/cholesterol/": "https://en.wikipedia.org/wiki/Hypercholesterolemia",
  "/treatments/heart-failure/": "https://en.wikipedia.org/wiki/Heart_failure",
  "/treatments/valve-disease/": "https://en.wikipedia.org/wiki/Valvular_heart_disease",
  "/treatments/congenital-heart-disease/": "https://en.wikipedia.org/wiki/Congenital_heart_defect",
};

/* ICD-10 codes only where a single standard code maps cleanly. */
const ICD10: Record<string, string> = {
  "/treatments/high-blood-pressure/": "I10",
  "/treatments/heart-failure/": "I50.9",
  "/treatments/cholesterol/": "E78.5",
};

/* Pages whose subject is a condition being managed, not a procedure done. */
const CONDITION_PAGES = new Set([
  "/treatments/high-blood-pressure/",
  "/treatments/cholesterol/",
  "/treatments/heart-failure/",
  "/treatments/valve-disease/",
  "/treatments/congenital-heart-disease/",
]);

/* The condition a procedure page explains and treats. */
const TREATS: Record<string, { name: string; sameAs: string }> = {
  "/treatments/heart-attack-care/": {
    name: "Heart attack",
    sameAs: "https://en.wikipedia.org/wiki/Myocardial_infarction",
  },
  "/treatments/angioplasty-and-stents/": {
    name: "Blocked heart artery",
    sameAs: "https://en.wikipedia.org/wiki/Coronary_artery_disease",
  },
  "/treatments/peripheral-angioplasty/": {
    name: "Peripheral artery disease",
    sameAs: "https://en.wikipedia.org/wiki/Peripheral_artery_disease",
  },
  "/treatments/renal-artery-stenting/": {
    name: "Renal artery stenosis",
    sameAs: "https://en.wikipedia.org/wiki/Renal_artery_stenosis",
  },
  "/treatments/tavi/": {
    name: "Aortic stenosis",
    sameAs: "https://en.wikipedia.org/wiki/Aortic_stenosis",
  },
  "/treatments/asd-device-closure/": {
    name: "Atrial septal defect",
    sameAs: "https://en.wikipedia.org/wiki/Atrial_septal_defect",
  },
};

function conditionNode(p: ContentPage): Node | null {
  const c = TREATS[p.url];
  if (!c) return null;
  return {
    "@type": "MedicalCondition",
    "@id": `${abs(p.url)}#condition`,
    name: c.name,
    sameAs: c.sameAs,
    possibleTreatment: { "@id": `${abs(p.url)}#procedure` },
  } as Node;
}

const PATIENT_AUDIENCE = {
  "@type": "MedicalAudience",
  audienceType: "Patient",
};

function websiteNode(): Node {
  return {
    "@type": "WebSite",
    "@id": IDS.website,
    url: `${SITE_URL}/`,
    name: site.brand,
    inLanguage: "en-IN",
    publisher: { "@id": IDS.organization },
  } as Node;
}

function organizationNode(): Node {
  return {
    "@type": "Organization",
    "@id": IDS.organization,
    name: site.brand,
    url: `${SITE_URL}/`,
    description: `${site.brand}, the cardiology practice of ${site.person.name} in ${site.address.city}, ${site.address.region}, India.`,
    logo: LOGO,
    founder: { "@id": IDS.physician },
    sameAs: PROFILES,
  } as Node;
}

function postalAddress() {
  const a = site.address;
  return {
    "@type": "PostalAddress",
    streetAddress: `${a.hospital}, ${a.street}`,
    addressLocality: a.city,
    addressRegion: a.region,
    postalCode: a.postal,
    addressCountry: a.country,
  };
}

function geo() {
  return {
    "@type": "GeoCoordinates",
    latitude: site.geo.lat,
    longitude: site.geo.lng,
  };
}

const PROCEDURE_TYPES: Record<string, string> = {
  test: "MedicalTest",
  procedure: "MedicalProcedure",
  treatment: "MedicalTherapy",
};

/** "ECG Test in Raipur" -> "ECG Test" */
function procedureName(seoTitleBase: string): string {
  return seoTitleBase.replace(/ in Raipur$/i, "");
}

function serviceList() {
  return allPages()
    .filter((p) => p.fm.type === "test" || p.fm.type === "procedure" || p.fm.type === "treatment")
    .map((p) => ({
      "@type": PROCEDURE_TYPES[p.fm.type],
      name: procedureName(p.fm.seoTitleBase),
      url: abs(p.url),
    }));
}

/** Full node on home + contact pages; compact stub everywhere else. */
function clinicNode(full: boolean): Node {
  const base: Record<string, unknown> = {
    "@type": ["MedicalClinic", "LocalBusiness"],
    "@id": IDS.clinic,
    name: site.brand,
    url: `${SITE_URL}/`,
    image: abs("/images/hospital.jpg"),
    logo: LOGO,
    telephone: site.phone.e164,
    address: postalAddress(),
    geo: geo(),
    medicalSpecialty: "Cardiovascular",
    areaServed: AREAS_SERVED,
    openingHoursSpecification: OPD_SPEC,
    paymentAccepted: PAYMENT_ACCEPTED,
    currenciesAccepted: CURRENCIES,
  };
  if (!full) return base as Node;
  base.email = site.email;
  // Emergency and appointment contact points are declared explicitly below.
  // The practice does not claim a pharmacy or diagnostics business of its own.
  base.photo = [
    {
      "@type": "ImageObject",
      contentUrl: abs("/images/hospital.jpg"),
      name: "Aarogya Hospital and Research Center, Shankar Nagar, Raipur",
    },
    {
      "@type": "ImageObject",
      contentUrl: abs("/images/reception.jpg"),
      name: "Clinic reception",
    },
    {
      "@type": "ImageObject",
      contentUrl: abs("/images/consult.jpg"),
      name: "Consultation room",
    },
  ];
  base.sameAs = PROFILES;
  if (MAPS_CID) base.hasMap = MAPS_CID;
  base.founder = { "@id": IDS.physician };
  base.employee = { "@id": IDS.physician };
  base.parentOrganization = { "@id": IDS.organization };
  base.availableService = serviceList();
  const centreNodes = site.opd.map((o) => ({
    "@type": "MedicalClinic",
    "@id": `${SITE_URL}/#clinic-${o.id}`,
    name: o.brandName,
    telephone: site.phone.e164,
    containedInPlace: {
      "@type": "Hospital",
      name: o.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: o.town,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
    },
    address:
      o.id === "raipur"
        ? postalAddress()
        : {
            "@type": "PostalAddress",
            addressLocality: o.town,
            addressRegion: site.address.region,
            addressCountry: site.address.country,
          },
    ...(o.id === "raipur" ? { geo: geo() } : {}),
    medicalSpecialty: "Cardiovascular",
    openingHoursSpecification: opdHours(o.id),
    parentOrganization: { "@id": IDS.organization },
    availableService: serviceList(),
  }));
  base.department = centreNodes;
  base.location = centreNodes.map((n) => ({ "@id": n["@id"] }));
  base.isAcceptingNewPatients = true;
  base.knowsLanguage = [...site.person.knownLanguages];
  base.contactPoint = [
    {
      "@type": "ContactPoint",
      telephone: site.phone.e164,
      contactType: "emergency",
      areaServed: "IN",
      availableLanguage: [...site.person.knownLanguages],
    },
    {
      "@type": "ContactPoint",
      telephone: site.phone.e164,
      contactType: "appointments",
      areaServed: "IN",
      availableLanguage: [...site.person.knownLanguages],
      url: `https://wa.me/${site.whatsapp}`,
    },
  ];
  // The /book/ flow builds a WhatsApp appointment request.
  base.potentialAction = {
    "@type": "ReserveAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: abs("/book/"),
      actionPlatform: [
        "http://schema.org/DesktopWebPlatform",
        "http://schema.org/MobileWebPlatform",
      ],
    },
    result: { "@type": "Reservation", name: "Appointment request" },
  };
  return base as Node;
}

/**
 * Date of the SSB SHQ (Spl Ops), Bhilai heart talk, as ISO 8601
 * ("YYYY-MM-DD", or "YYYY-MM-DDTHH:MM+05:30" when the time is known).
 * Google requires startDate on every Event, so the Event node is only
 * emitted once the real date is filled in here. Do not guess it.
 */
const SSB_TALK_START_DATE = null as string | null;

function ssbTalkEvent(): Node[] {
  if (!SSB_TALK_START_DATE) return [];
  return [
    {
      "@type": "Event",
      name: "Heart health talk at SSB SHQ (Spl Ops), Bhilai",
      startDate: SSB_TALK_START_DATE,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      description:
        "Dr. Chirag spoke to the jawans, officers and staff of the Sashastra Seema Bal at its Sector Headquarters (Special Operations) in Bhilai, in a programme run with Sparsh Multispeciality Hospital. The talk covered the warning signs of a heart attack, the golden hour, BP, sugar and cholesterol, stress, sleep and shift duty, fitness after 40, and when to get an ECG.",
      location: {
        "@type": "Place",
        name: "SSB Sector Headquarters (Special Operations), Bhilai",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bhilai",
          addressRegion: "Chhattisgarh",
          addressCountry: "IN",
        },
      },
      performer: { "@id": IDS.physician },
      organizer: { "@type": "Organization", name: "Sparsh Multispeciality Hospital, Bhilai" },
      url: abs("/in-the-news/"),
      image: abs("/images/press/ssb-talk.jpg"),
    } as Node,
  ];
}

const REGISTRATION = {
  "@type": "PropertyValue",
  propertyID: site.person.registrationCouncil,
  name: "Medical registration number",
  value: site.person.registrationNumber,
};

/** The official portrait as an ImageObject, shared by @id. */
function doctorPhoto() {
  const photo = site.person.photo;
  return {
    "@type": "ImageObject",
    "@id": IDS.photo,
    url: abs(photo.src),
    contentUrl: abs(photo.src),
    width: photo.width,
    height: photo.height,
    caption: photo.caption,
  };
}

/** Full node on home + /about/; compact stub everywhere else. */
function physicianNode(full: boolean): Node {
  const base: Record<string, unknown> = {
    "@type": ["Physician", "Person"],
    "@id": IDS.physician,
    name: site.person.name,
    jobTitle: site.person.title,
    url: abs("/about/"),
    image: doctorPhoto(),
    medicalSpecialty: "Cardiovascular",
    worksFor: { "@id": IDS.clinic },
    address: postalAddress(),
    telephone: site.phone.e164,
    identifier: [REGISTRATION],
  };
  if (!full) return base as Node;
  base.hasCredential = site.person.education.map((e) => ({
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "degree",
    name: e.note ? `${e.degree} (${e.note})` : e.degree,
    description: e.institution,
  }));
  base.alumniOf = [
    {
      "@type": "CollegeOrUniversity",
      name: "Jawaharlal Nehru Medical College, Datta Meghe Institute of Medical Sciences",
      address: "Sawangi (Meghe), Wardha",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Nalanda Medical College and Hospital",
      address: "Patna",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Vardhman Mahavir Medical College and Safdarjung Hospital",
      address: "New Delhi",
    },
  ];
  base.award = [...site.person.awards];
  base.knowsAbout = [...site.person.knowsAbout];
  base.honorificSuffix = site.person.qualifications;
  base.knowsLanguage = [...site.person.knownLanguages];
  base.hospitalAffiliation = AFFILIATIONS;
  base.openingHoursSpecification = OPD_SPEC;
  base.identifier = [
    {
      "@type": "PropertyValue",
      propertyID: "ORCID",
      value: ORCID_URL,
    },
    REGISTRATION,
  ];
  base.sameAs = [...PROFILES, ...PHYSICIAN_SAMEAS];
  // Press features: the clippings live on /in-the-news/.
  base.subjectOf = [
    {
      "@type": "NewsArticle",
      headline: "Emotional distress can affect heart health",
      datePublished: "2026-09-29",
      publisher: { "@type": "Organization", name: "Central Chronicle" },
      url: abs("/in-the-news/"),
      image: abs("/images/press/clip-emotional.jpg"),
    },
    {
      "@type": "NewsArticle",
      headline: "आरोग्य हॉस्पिटल में डॉ. चिराग अग्रवाल ने की गंभीर हार्ट अटैक मरीज की सफल एंजियोप्लास्टी",
      inLanguage: "hi",
      publisher: { "@type": "Organization", name: "Vishwa Parivar" },
      url: abs("/in-the-news/"),
      image: abs("/images/press/clip-angioplasty-hindi.jpg"),
    },
    {
      "@type": "NewsArticle",
      headline: "How Modern Blood Thinners Work in Your Body",
      url: abs("/in-the-news/"),
      image: abs("/images/press/clip-blood-thinners.jpg"),
    },
    {
      "@type": "NewsArticle",
      headline: "Experts help connect the dots between health and wellness",
      url: abs("/in-the-news/"),
      image: abs("/images/press/clip-experts.jpg"),
    },
    ...ssbTalkEvent(),
  ];
  return base as Node;
}

/* ------------------------------------------------------------------ */
/* Page node                                                           */
/* ------------------------------------------------------------------ */

/** Types whose page node carries the medical-review fields. */
const REVIEWED: ReadonlySet<string> = new Set([
  "doctor",
  "faq",
  "hub",
  "test",
  "treatment",
  "procedure",
  "post",
]);

function pageNode(p: ContentPage): Node {
  const t = p.fm.type;
  const type =
    t === "doctor"
      ? "ProfilePage"
      : t === "contact"
        ? "ContactPage"
        : t === "hub"
          ? "CollectionPage"
          : t === "test" || t === "treatment" || t === "procedure" || t === "post"
            ? "MedicalWebPage"
            : "WebPage";

  const node: Record<string, unknown> = {
    "@type": type,
    "@id": `${abs(p.url)}#webpage`,
    url: abs(p.url),
    name: p.fm.title,
    description: p.fm.description,
    isPartOf: { "@id": IDS.website },
    inLanguage: "en-IN",
    primaryImageOfPage:
      p.fm.ogImage === site.person.photo.src
        ? { "@id": IDS.photo }
        : { "@type": "ImageObject", url: abs(p.fm.ogImage) },
    dateModified: modifiedDate(p),
  };
  if (p.url !== "/") node.breadcrumb = { "@id": `${abs(p.url)}#breadcrumb` };

  if (REVIEWED.has(t)) {
    node.reviewedBy = { "@id": IDS.physician };
    node.lastReviewed = p.fm.lastReviewed;
  }

  if (t === "doctor") {
    node.mainEntity = { "@id": IDS.physician };
  }

  if (t === "home" || t === "contact") node.about = { "@id": IDS.clinic };

  if (t === "hub") {
    node.mainEntity = {
      "@type": "ItemList",
      itemListElement: allPages()
        .filter((c) => c.url !== p.url && c.url.startsWith(p.url))
        .map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: abs(c.url),
        })),
    };
  }

  const isMedicalPage =
    t === "test" || t === "treatment" || t === "procedure" || t === "post";
  if (isMedicalPage) {
    node.headline = p.fm.h1;
    node.image = abs(p.fm.ogImage);
    node.author = { "@id": IDS.physician };
    node.publisher = { "@id": IDS.organization };
    node.audience = PATIENT_AUDIENCE;
    // Test, treatment and answer pages open with the "#minute" quick-answer
    // section; health-library guides open with the first block of #prose.
    node.speakable = {
      "@type": "SpeakableSpecification",
      cssSelector: p.url.startsWith("/health-library/")
        ? ["#prose > :first-child"]
        : ["#minute"],
    };
    if (p.datePublished) node.datePublished = p.datePublished;
  }

  if (t === "post" && p.url.startsWith("/answers/")) {
    const pillar = p.fm.pillarPage ? entityFor(p.fm.pillarPage) : null;
    const linked = bodyServiceLinks(p).filter((u) => u !== p.fm.pillarPage);
    if (pillar) {
      node.about = pillar;
      node.significantLink = pillar.url;
    }
    const mentions = linked.map(entityFor).filter((e): e is Node => e !== null);
    if (mentions.length) node.mentions = mentions;
    const related = [...linked.map((u) => abs(u)), abs("/about/")];
    node.relatedLink = related;
  }

  if (t === "test" || t === "treatment" || t === "procedure") {
    node.specialty = "Cardiovascular";
    const isCondition = CONDITION_PAGES.has(p.url);
    const subject = {
      "@type": isCondition ? "MedicalCondition" : PROCEDURE_TYPES[t],
      name: procedureName(p.fm.seoTitleBase),
      "@id": `${abs(p.url)}#procedure`,
    };
    node.about = TREATS[p.url] ? [subject, { "@id": `${abs(p.url)}#condition` }] : subject;
    node.mainEntity = { "@id": `${abs(p.url)}#procedure` };
  }

  const citations = citationsFor(p);
  if (citations.length) node.citation = citations;

  return node as Node;
}

/** Main entity of a test/treatment page, for answer pages to point at. */
function entityFor(url: string): Node | null {
  const q = allPages().find((x) => x.url === url);
  if (!q || !PROCEDURE_TYPES[q.fm.type]) return null;
  return {
    "@type": CONDITION_PAGES.has(url) ? "MedicalCondition" : PROCEDURE_TYPES[q.fm.type],
    "@id": `${abs(url)}#procedure`,
    name: procedureName(q.fm.seoTitleBase),
    url: abs(url),
  } as Node;
}

/** Test and treatment pages an answer page links to in its body. */
function bodyServiceLinks(p: ContentPage): string[] {
  const out: string[] = [];
  for (const m of p.markdown.matchAll(/\]\((\/(?:tests|treatments)\/[a-z0-9-]+\/)\)/g)) {
    if (!out.includes(m[1])) out.push(m[1]);
  }
  return out;
}

/**
 * Citations: references.json for the core pages; for answer pages, the
 * numbered "## References" list that is visible on the page.
 */
function citationsFor(p: ContentPage): { "@type": string; name: string; url?: string }[] {
  const fromFile = referenceUrls(p.url);
  if (fromFile.length) return fromFile;
  const section = p.markdown.split(/^## References\s*$/m)[1];
  if (!section) return [];
  const list = section.split(/^## /m)[0];
  return list
    .split("\n")
    .map((l) => l.match(/^\d+\.\s+(.+)$/)?.[1]?.trim())
    .filter((l): l is string => Boolean(l))
    .map((l) => {
      const url = l.match(/https?:\/\/\S+$/)?.[0];
      const name = (url ? l.slice(0, -url.length) : l).trim().replace(/[.\s]+$/, "");
      return { "@type": "CreativeWork", name, ...(url ? { url } : {}) };
    });
}

/**
 * Other names for each page's subject. Only true synonyms of the test,
 * procedure or condition itself; symptom words (dil ka daura, seene mein
 * dard, saans phoolna) are not names of a test or procedure, so they live in
 * llms.txt and, for conditions, in signOrSymptom below.
 */
const ALT_NAMES: Record<string, string[]> = {
  "/tests/ecg/": ["Electrocardiogram", "EKG"],
  "/tests/2d-echo/": ["Echocardiogram", "Echo test", "2D echocardiography"],
  "/tests/treadmill-test-tmt/": ["TMT", "Exercise stress test", "Exercise ECG"],
  "/tests/24-hour-bp-monitoring/": ["ABPM", "Ambulatory blood pressure monitoring"],
  "/tests/holter-monitoring/": ["Holter test", "24-hour ECG monitoring"],
  "/tests/color-doppler/": ["Colour Doppler", "Doppler ultrasound"],
  "/tests/coronary-risk-check/": ["Heart risk assessment", "Cardiovascular risk assessment"],
  "/treatments/high-blood-pressure/": ["Hypertension", "High BP", "uchch raktchaap"],
  "/treatments/cholesterol/": ["High cholesterol", "Dyslipidaemia"],
  "/treatments/heart-failure/": ["Congestive heart failure", "Weak heart pumping"],
  "/treatments/coronary-angiography/": ["Coronary angiogram", "Cardiac catheterisation", "CAG"],
  "/treatments/angioplasty-and-stents/": [
    "Coronary angioplasty",
    "PCI",
    "Percutaneous coronary intervention",
    "PTCA",
    "stent dalna",
  ],
  "/treatments/pacemaker/": ["Pacemaker implantation", "Permanent pacemaker"],
  "/treatments/heart-attack-care/": ["Primary angioplasty", "Primary PCI", "Heart attack treatment", "STEMI care"],
  "/treatments/icd-and-crt/": ["ICD implantation", "CRT implantation", "Cardiac resynchronisation therapy"],
  "/treatments/eps-and-rfa/": ["Electrophysiology study", "Radiofrequency ablation", "Rhythm ablation"],
  "/treatments/asd-device-closure/": ["ASD closure", "Hole in the heart device closure"],
  "/treatments/tavi/": ["Transcatheter aortic valve implantation", "TAVR"],
  "/treatments/peripheral-angioplasty/": ["Peripheral angioplasty", "Leg artery angioplasty", "PAD treatment"],
  "/treatments/renal-artery-stenting/": ["Renal artery angioplasty", "Renal artery stenosis treatment"],
  "/treatments/valve-disease/": ["Valvular heart disease", "Heart valve disease"],
  "/treatments/structural-heart/": ["Structural heart intervention"],
  "/treatments/congenital-heart-disease/": ["Congenital heart defect", "Hole in the heart"],
};

/** Symptoms the condition pages describe, with the words patients use. */
const SYMPTOMS: Record<string, { name: string; alternateName?: string[] }[]> = {
  "/treatments/heart-failure/": [
    { name: "Breathlessness", alternateName: ["saans phoolna"] },
    { name: "Swollen feet and ankles" },
    { name: "Tiredness" },
  ],
  "/treatments/valve-disease/": [
    { name: "Breathlessness", alternateName: ["saans phoolna"] },
    { name: "Chest pain", alternateName: ["seene mein dard"] },
    { name: "Palpitations", alternateName: ["dhadkan tez hona"] },
  ],
};

/* Procedure type and body location, only where the page says so. */
const PROCEDURE_DETAIL: Record<string, { procedureType?: string; bodyLocation: string }> = {
  "/treatments/coronary-angiography/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Coronary arteries",
  },
  "/treatments/angioplasty-and-stents/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Coronary arteries",
  },
  "/treatments/structural-heart/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Heart",
  },
  "/treatments/pacemaker/": { bodyLocation: "Heart" },
  "/treatments/heart-attack-care/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Coronary arteries",
  },
  "/treatments/icd-and-crt/": { bodyLocation: "Heart" },
  "/treatments/eps-and-rfa/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Heart",
  },
  "/treatments/asd-device-closure/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Atrial septum",
  },
  "/treatments/tavi/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Aortic valve",
  },
  "/treatments/peripheral-angioplasty/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Leg arteries",
  },
  "/treatments/renal-artery-stenting/": {
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Renal arteries",
  },
};

function procedureNode(p: ContentPage): Node {
  const alt = ALT_NAMES[p.url] ?? [];
  const isCondition = CONDITION_PAGES.has(p.url);
  const node: Record<string, unknown> = {
    "@type": isCondition ? "MedicalCondition" : PROCEDURE_TYPES[p.fm.type],
    "@id": `${abs(p.url)}#procedure`,
    name: procedureName(p.fm.seoTitleBase),
    ...(alt.length ? { alternateName: alt } : {}),
    url: abs(p.url),
    description: p.fm.description,
    // provider is declared on Service/Action, not MedicalEntity - the page's
    // Service node carries that link instead.
    ...(isCondition ? {} : { relevantSpecialty: "Cardiovascular" }),
  };
  if (WIKIPEDIA[p.url]) node.sameAs = WIKIPEDIA[p.url];
  const detail = PROCEDURE_DETAIL[p.url];
  if (detail && !isCondition) {
    if (detail.procedureType) node.procedureType = detail.procedureType;
    node.bodyLocation = detail.bodyLocation;
  }
  if (isCondition) {
    node.associatedAnatomy = { "@type": "AnatomicalStructure", name: "Heart" };
    const symptoms = SYMPTOMS[p.url];
    if (symptoms) {
      node.signOrSymptom = symptoms.map((s) => ({
        "@type": "MedicalSignOrSymptom",
        name: s.name,
        ...(s.alternateName ? { alternateName: s.alternateName } : {}),
      }));
    }
  }
  if (ICD10[p.url]) {
    node.code = {
      "@type": "MedicalCode",
      codeValue: ICD10[p.url],
      codingSystem: "ICD-10",
    };
  }
  return node as Node;
}

/** The care offered on a medical page, linked back to the clinic. */
function serviceNode(p: ContentPage): Node {
  return {
    "@type": "Service",
    "@id": `${abs(p.url)}#service`,
    name: p.fm.seoTitleBase,
    serviceType: procedureName(p.fm.seoTitleBase),
    provider: { "@id": IDS.clinic },
    areaServed: OPD_TOWNS.map((town) => ({ "@type": "City", name: town })),
  } as Node;
}

/** ScholarlyArticle nodes for the doctor's publications (emitted on /about/). */
function scholarlyArticleNodes(): Node[] {
  return PUBLICATIONS.map((pub) => ({
    "@type": "ScholarlyArticle",
    "@id": `${abs("/about/")}#${pub.doi.split("/").pop()}`,
    headline: pub.title,
    author: pub.authors.split(",").map((a) => {
      const name = a.trim();
      return name === "Chirag Agrawal"
        ? { "@id": IDS.physician }
        : { "@type": "Person", name };
    }),
    isPartOf: { "@type": "Periodical", name: pub.journal },
    datePublished: pub.datePublished,
    url: pub.doi,
    sameAs: pub.doi,
  }));
}

function articleNode(p: ContentPage): Node {
  const citations = citationsFor(p);
  const node: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": `${abs(p.url)}#article`,
    headline: p.fm.h1,
    description: p.fm.description,
    image: abs(p.fm.ogImage),
    author: { "@id": IDS.physician },
    // reviewedBy is a WebPage property - the MedicalWebPage node carries it.
    publisher: { "@id": IDS.organization },
    mainEntityOfPage: { "@id": `${abs(p.url)}#webpage` },
    ...(p.datePublished ? { datePublished: p.datePublished } : {}),
    dateModified: modifiedDate(p),
    wordCount: p.fm.wordCount,
    inLanguage: "en-IN",
    ...(citations.length ? { citation: citations } : {}),
  };
  return node as Node;
}

function faqNode(p: ContentPage): Node | null {
  const items = p.fm.faqs
    .filter((f) => !f.q.includes("[CONFIRM") && !f.a.includes("[CONFIRM"))
    .map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    }));
  if (!items.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${abs(p.url)}#faq`,
    mainEntity: items,
  } as Node;
}

/** The visible breadcrumb, read from the page markup so both always match. */
function visibleCrumbs(p: ContentPage): { name: string; url: string }[] {
  const html = previewFor(p.url)?.html ?? "";
  const nav = html.match(/<nav[^>]*class="crumbs"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
  const out: { name: string; url: string }[] = [];
  for (const m of nav.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>|<span[^>]*>([^<]+)<\/span>/g)) {
    const name = (m[2] ?? m[3]).replace(/&amp;/g, "&").replace(/&#(?:x27|39);/g, "'").trim();
    if (!name || name === "/") continue;
    out.push({ name, url: m[1] ?? p.url });
  }
  return out;
}

function breadcrumbNode(p: ContentPage): Node | null {
  if (p.url === "/") return null;
  const seen = visibleCrumbs(p);
  const crumbs =
    seen.length > 1
      ? seen
      : [
          { name: "Home", url: "/" },
          { name: p.fm.seoTitleBase, url: p.url },
        ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(p.url)}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.url),
    })),
  } as Node;
}

/* ------------------------------------------------------------------ */

/** The single @graph for a page, in the expected node order. */
export function buildGraph(p: ContentPage): Graph {
  const t = p.fm.type;
  const isMedical = t === "test" || t === "treatment" || t === "procedure";
  const nodes = [
    websiteNode(),
    organizationNode(),
    pageNode(p),
    clinicNode(t === "home" || t === "contact"),
    physicianNode(t === "home" || t === "doctor"),
    isMedical ? procedureNode(p) : null,
    isMedical ? conditionNode(p) : null,
    isMedical ? serviceNode(p) : null,
    ...(t === "doctor" ? scholarlyArticleNodes() : []),
    t === "post" ? articleNode(p) : null,
    faqNode(p),
    breadcrumbNode(p),
  ].filter((n): n is Node => n !== null);
  return { "@context": "https://schema.org", "@graph": nodes } as unknown as Graph;
}
