/**
 * lib/site.ts - single source of facts for Chirag Heart Care.
 * Built from resources/docs/site-facts.json. Nothing else may hold a phone
 * number, address or OPD time. Every value that still carries a [CONFIRM]
 * marker is listed in TODO_CONFIRM below and blocks `npm run launch-check`.
 */

export interface Education {
  degree: string;
  note: string;
  institution: string;
}

export interface Opd {
  id: "raipur" | "bhilai";
  label: string;
  /** Patient-facing practice name, marketed before the host hospital. */
  brandName: string;
  /** Host hospital or venue line shown under brandName. */
  venue: string;
  name: string;
  town: string;
  days: string;
  hours: string;
  /** Mon..Sun pattern: 1 = consulting, 0 = off. */
  weekly: number[];
  /** Session windows in minutes from midnight IST. */
  sessions: [number, number][];
}

export const site = {
  brand: "Chirag Heart Care",
  domain: "chiragheartcare.com",
  url: "https://chiragheartcare.com",
  person: {
    name: "Dr. Chirag Agrawal",
    slug: "dr-chirag-agrawal",
    title: "Consultant Interventional Cardiologist",
    qualifications: "MBBS, MD (Medicine), DM (Cardiology)",
    education: [
      {
        degree: "MBBS",
        note: "Gold medal, nine distinctions",
        institution: "Jawaharlal Nehru Medical College, Datta Meghe Institute of Medical Sciences (DMIMS), Sawangi (Meghe), Wardha (2017)",
      },
      {
        degree: "MD (Medicine)",
        note: "Gold medal",
        institution: "Nalanda Medical College and Hospital, Patna (2022)",
      },
      {
        degree: "DM (Cardiology)",
        note: "",
        institution: "Vardhman Mahavir Medical College and Safdarjung Hospital, New Delhi (2025)",
      },
    ] satisfies Education[],
    experienceYears: "6+",
    registration: "Chhattisgarh Medical Council, Reg. No. CGMC 17355/2026",
    registrationNumber: "CGMC 17355/2026",
    registrationCouncil: "Chhattisgarh Medical Council",
    /** The one official portrait. Used for the doctor everywhere. */
    photo: {
      src: "/images/dr-chirag-agrawal-cardiologist-raipur.webp",
      width: 560,
      height: 890,
      alt: "Dr. Chirag Agrawal, interventional cardiologist in Raipur",
      caption: "Dr. Chirag Agrawal, Consultant Interventional Cardiologist",
    },
    highlights: [
      { value: "6+", label: "years of clinical experience" },
      { value: "1,000+", label: "coronary angioplasties, including complex cases" },
      { value: "100+", label: "pacemaker and ICD implants" },
    ],
    highlightsNote: "Procedure numbers as reported by Dr. Chirag Agrawal, December 2026.",
    languages: "Hindi, English",
    /** Languages confirmed for schema use (Chhattisgarhi stays out until confirmed). */
    knownLanguages: ["en", "hi"],
    awards: ["Gold medal, MBBS", "Gold medal, MD (Medicine)"],
    knowsAbout: [
      "Coronary angiography",
      "Angioplasty",
      "Pacemaker implantation",
      "Primary angioplasty for heart attack",
      "ICD implantation",
      "Cardiac resynchronisation therapy (CRT)",
      "Electrophysiology study and radiofrequency ablation",
      "ASD device closure",
      "TAVI",
      "Peripheral angioplasty",
      "Renal artery stenting",
      "Echocardiography",
      "Hypertension",
      "Dyslipidaemia",
      "Heart failure",
      "Preventive cardiology",
      "Valvular heart disease",
      "Congenital heart disease",
    ],
  },
  address: {
    hospital: "Aarogya Hospital and Research Center",
    street: "Opposite HDFC Bank, near Saicus Gym, Shankar Nagar",
    city: "Raipur",
    region: "Chhattisgarh",
    postal: "492004",
    country: "IN",
    note: 'Official spelling is "Aarogya" (aarogyahospitalraipur.com); "Aarogy" on the old site was a typo. PIN follows the Google Business Profile: 492004.',
  },
  geo: { lat: 21.25482, lng: 81.65972 },
  phone: { e164: "+918120012121", display: "+91 81200 12121", short: "81200 12121", emergencyLabel: "Heart emergency" },
  whatsapp: "918120012121",
  email: "drchiragcardiologist@gmail.com",
  emailObfuscated: "drchiragcardiologist@gmail.com",
  profiles: {
    facebook: "https://www.facebook.com/people/Chirag-Heart-Care/61586352470033/",
    instagram: "https://www.instagram.com/drchirag_cardiologist/",
    googleBusiness: "https://maps.app.goo.gl/dof6tqat7FdgxyPc7",
    practo: "",
    justdial: "",
    youtube: "",
    linkedin: "",
  },
  mapsPlaceId: "0x3a28ddfb6fa50185:0x8647bad206c712d1",
  opd: [
    {
      id: "raipur",
      label: "Main centre",
      brandName: "Chirag Heart Care, Raipur",
      venue: "Aarogya Hospital and Research Center",
      name: "Aarogya Hospital",
      town: "Raipur",
      days: "Monday to Saturday",
      daysConfirm: false,
      hours: "11 am to 2 pm and 7 pm to 8 pm",
      weekly: [1, 1, 1, 1, 1, 1, 0],
      sessions: [
        [660, 840],
        [1140, 1200],
      ],
    },
    {
      id: "bhilai",
      label: "Afternoon OPD",
      brandName: "Chirag Heart Care, Bhilai",
      venue: "Sparsh Hospital",
      name: "Sparsh Hospital",
      town: "Bhilai",
      days: "Monday to Saturday",
      daysConfirm: false,
      hours: "3 pm to 5 pm",
      weekly: [1, 1, 1, 1, 1, 1, 0],
      sessions: [[900, 1020]],
    },
  ] satisfies (Opd & { daysConfirm: boolean })[],
  areasServed: ["Raipur", "Bhilai", "Durg", "Chhattisgarh"],
  localWords: {
    "heart attack": "dil ka daura (Hindi)",
    "high blood pressure": "high BP, uchch raktchaap (Hindi)",
    cholesterol: "charbi, cholesterol (Hindi)",
    "chest pain": "seene mein dard (Hindi)",
    palpitations: "dhadkan tez hona (Hindi)",
    breathlessness: "saans phoolna (Hindi)",
    angioplasty: "stent dalna, balloon (Hindi)",
    "heart specialist": "dil ke doctor, hriday rog visheshagya (Hindi)",
  },
  privateFacts: {
    consultation_fee: "Shared at the time of booking.",
    procedure_cost: "Depends on the procedure and the hospital; discussed after the consultation.",
  },
  priceLevel: "",
  agency: {
    name: "Automize Media Labs",
    url: "https://www.automizemedialabs.com/",
    credit: "Powered by Automize Media Labs",
  },
  emergency: "Heart emergency? Call Chirag Heart Care on +91 81200 12121. For an ambulance, call 108 or 112.",
  payments: {
    raipur: "Ayushman Bharat card, cashless insurance through TPAs, Biju Swasthya Kalyan Yojana (BSKY) card and the SECL scheme",
  },
  /** IndexNow key, generated once. Served from public/<key>.txt. */
  indexNowKey: "7f3d9a2b4e6c81f05a9b3d7e2c4f6a8b",
  reviewerLine:
    "Medically reviewed by Dr. Chirag Agrawal, MBBS, MD (Medicine), DM (Cardiology), Consultant Interventional Cardiologist, Chirag Heart Care. Reg. No. CGMC 17355/2026.",
} as const;

export type Site = typeof site;

/* ------------------------------------------------------------------ */
/* TODO_CONFIRM: every fact still waiting on a client answer.          */
/* ------------------------------------------------------------------ */

export interface ConfirmItem {
  path: string;
  value: string;
}

function collectConfirm(value: unknown, path: string, out: ConfirmItem[]): void {
  if (typeof value === "string") {
    if (value.includes("[CONFIRM")) out.push({ path, value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => collectConfirm(v, `${path}[${i}]`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) collectConfirm(v, path ? `${path}.${k}` : k, out);
  }
}

const confirmItems: ConfirmItem[] = [];
collectConfirm(site, "", confirmItems);

/** Every [CONFIRM] item in the site facts. Must be empty before launch. */
export const TODO_CONFIRM: readonly ConfirmItem[] = confirmItems;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** wa.me link with a prefilled message. The only place wa.me is built. */
export function waUrl(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}


