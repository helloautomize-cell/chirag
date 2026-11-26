import type { Graph } from "schema-dts";
import { site } from "../site";
import { SITE_URL, abs } from "./url";
import type { ContentPage } from "../content";
import { allPages } from "../content";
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
} as const;

const LOGO = abs("/images/brand/chirag-logo.svg");
const PROFILES = [
  site.profiles.facebook,
  site.profiles.instagram,
  site.profiles.googleBusiness,
].filter(
  (p) => p && !p.includes("[CONFIRM"),
);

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
  };
  if (!full) return base as Node;
  const country = {
    "@type": "Country",
    name: "India",
    identifier: site.address.country,
  };
  const state = {
    "@type": "State",
    name: site.address.region,
    containedInPlace: country,
  };
  base.email = site.email;
  base.areaServed = [
    ...site.areasServed
      .filter((t) => t !== site.address.region)
      .map((town) => ({
        "@type": "City",
        name: town,
        containedInPlace: state,
      })),
    {
      "@type": "GeoCircle",
      geoMidpoint: geo(),
      geoRadius: 100000,
    },
  ];
  base.sameAs = PROFILES;
  base.founder = { "@id": IDS.physician };
  base.employee = { "@id": IDS.physician };
  base.availableService = serviceList();
  base.contactPoint = {
    "@type": "ContactPoint",
    telephone: site.phone.e164,
    contactType: "appointments",
    availableLanguage: [...site.person.knownLanguages],
    url: `https://wa.me/${site.whatsapp}`,
  };
  return base as Node;
}

/** Full node on home + /about/; compact stub everywhere else. */
function physicianNode(full: boolean): Node {
  const base: Record<string, unknown> = {
    "@type": ["Physician", "Person"],
    "@id": IDS.physician,
    name: site.person.name,
    jobTitle: site.person.title,
    url: abs("/about/"),
    image: abs("/images/d-note.jpg"),
    medicalSpecialty: "Cardiovascular",
    worksFor: { "@id": IDS.clinic },
    address: postalAddress(),
    telephone: site.phone.e164,
  };
  if (!full) return base as Node;
  base.alternateName = (site.localWords["heart specialist"] ?? "")
    .replace(/\s*\(Hindi\)\s*$/i, "")
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean);
  base.hasCredential = site.person.education.map((e) => ({
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "degree",
    name: e.note ? `${e.degree} (${e.note})` : e.degree,
  }));
  base.alumniOf = site.person.education
    .filter((e) => !e.institution.includes("[CONFIRM"))
    .map((e) => {
      const comma = e.institution.lastIndexOf(",");
      return {
        "@type": "CollegeOrUniversity",
        name: comma === -1 ? e.institution : e.institution.slice(0, comma).trim(),
        address: comma === -1 ? undefined : e.institution.slice(comma + 1).trim(),
      };
    });
  base.award = [...site.person.awards];
  base.knowsAbout = [...site.person.knowsAbout];
  base.sameAs = PROFILES;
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
    primaryImageOfPage: abs(p.fm.ogImage),
  };

  if (REVIEWED.has(t)) {
    node.reviewedBy = { "@id": IDS.physician };
    node.lastReviewed = p.fm.lastReviewed;
  }

  if (t === "doctor") {
    node.mainEntity = { "@id": IDS.physician };
  }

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

  if (t === "test" || t === "treatment" || t === "procedure") {
    node.audience = { "@type": "Patient" };
    node.specialty = "Cardiovascular";
    node.about = {
      "@type": PROCEDURE_TYPES[t],
      name: procedureName(p.fm.seoTitleBase),
      "@id": `${abs(p.url)}#procedure`,
    };
    node.mainEntity = { "@id": `${abs(p.url)}#procedure` };
  }

  const citations = referenceUrls(p.url);
  if (citations.length) node.citation = citations;

  return node as Node;
}

/**
 * Local (Hindi) words patients use, mapped to the page where each belongs
 * (docs/seo/geo-aeo-plan.md section 1). They become `alternateName` on the
 * procedure node, and "dil ke doctor" sits on the physician for home/about.
 */
const LOCAL_NAME_MAP: Record<string, string[]> = {
  "/tests/ecg/": ["heart attack", "chest pain", "palpitations"],
  "/tests/2d-echo/": ["breathlessness"],
  "/tests/24-hour-bp-monitoring/": ["high blood pressure"],
  "/tests/holter-monitoring/": ["palpitations"],
  "/tests/coronary-risk-check/": ["cholesterol"],
  "/treatments/high-blood-pressure/": ["high blood pressure"],
  "/treatments/cholesterol/": ["cholesterol"],
  "/treatments/heart-failure/": ["breathlessness"],
  "/treatments/coronary-angiography/": ["heart attack", "chest pain"],
  "/treatments/angioplasty-and-stents/": ["heart attack", "chest pain", "angioplasty"],
  "/treatments/valve-disease/": ["breathlessness"],
};

/** "dil ka daura (Hindi)" -> "dil ka daura"; splits comma lists. */
function localNames(url: string): string[] {
  const keys = LOCAL_NAME_MAP[url];
  if (!keys) return [];
  const words = site.localWords as Record<string, string>;
  return keys.flatMap((k: string) =>
    (words[k] ?? "")
      .replace(/\s*\(Hindi\)\s*$/i, "")
      .split(",")
      .map((w: string) => w.trim())
      .filter(Boolean),
  );
}

function procedureNode(p: ContentPage): Node {
  const alt = localNames(p.url);
  return {
    "@type": PROCEDURE_TYPES[p.fm.type],
    "@id": `${abs(p.url)}#procedure`,
    name: procedureName(p.fm.seoTitleBase),
    ...(alt.length ? { alternateName: alt } : {}),
    url: abs(p.url),
    description: p.fm.description,
    relevantSpecialty: "Cardiovascular",
    provider: { "@id": IDS.physician },
  } as Node;
}

function articleNode(p: ContentPage): Node {
  const citations = referenceUrls(p.url);
  const node: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": `${abs(p.url)}#article`,
    headline: p.fm.h1,
    description: p.fm.description,
    image: abs(p.fm.ogImage),
    author: { "@id": IDS.physician },
    reviewedBy: { "@id": IDS.physician },
    publisher: { "@id": IDS.organization },
    mainEntityOfPage: { "@id": `${abs(p.url)}#webpage` },
    ...(p.datePublished ? { datePublished: p.datePublished } : {}),
    dateModified: p.fm.lastReviewed,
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

const HUB_LABELS: Record<string, string> = {
  "/tests/": "Tests",
  "/treatments/": "Treatments",
  "/health-library/": "Health library",
};

function breadcrumbNode(p: ContentPage): Node | null {
  if (p.url === "/") return null;
  const items: { "@type": "ListItem"; position: number; name: string; item: string }[] = [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
  ];
  const parent = Object.keys(HUB_LABELS).find((h) => p.url !== h && p.url.startsWith(h));
  if (parent) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: HUB_LABELS[parent],
      item: abs(parent),
    });
  }
  items.push({
    "@type": "ListItem",
    position: items.length + 1,
    name: p.fm.seoTitleBase,
    item: abs(p.url),
  });
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(p.url)}#breadcrumb`,
    itemListElement: items,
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
    t === "post" ? articleNode(p) : null,
    faqNode(p),
    breadcrumbNode(p),
  ].filter((n): n is Node => n !== null);
  return { "@context": "https://schema.org", "@graph": nodes } as unknown as Graph;
}
