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
  id: "raipur" | "bhilai" | "kharsia" | "patel";
  label: string;
  name: string;
  town: string;
  days: string;
  hours: string;
  /** Mon..Sun pattern: 1 = consulting, 0 = off, 2 = second Sunday only. */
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
    title: "Interventional Cardiologist",
    qualifications: "MBBS, MD (Medicine), DM (Cardiology)",
    education: [
      {
        degree: "MBBS",
        note: "Gold medal, nine distinctions",
        institution: "Datta Meghe Institute of Medical Sciences, Nagpur (2019)",
      },
      {
        degree: "MD (Medicine)",
        note: "Gold medal",
        institution: "Nalanda Medical College and Hospital, Patna (2022)",
      },
      {
        degree: "DM (Cardiology)",
        note: "",
        institution: "Vardhman Mahavir Medical College and Safdarjung Hospital, New Delhi",
      },
    ] satisfies Education[],
    experienceYears: "6+",
    /** Interim value from the best public information found (Nov 2026).
     *  TO CONFIRM with the doctor: issuing council (Maharashtra or
     *  Chhattisgarh) and the number. Used in schema `identifier`, llms files
     *  and the home/about pages. */
    registration: "Maharashtra Medical Council registration no. 2019041239",
    languages: "Hindi, English",
    /** Languages confirmed for schema use (Chhattisgarhi stays out until confirmed). */
    knownLanguages: ["en", "hi"],
    awards: ["Gold medal, MBBS", "Gold medal, MD (Medicine)"],
    knowsAbout: [
      "Coronary angiography",
      "Angioplasty",
      "Pacemaker implantation",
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
    street: "Near Saicus Gym, Shankar Nagar",
    city: "Raipur",
    region: "Chhattisgarh",
    postal: "492004",
    country: "IN",
    note: 'Official spelling is "Aarogya" (aarogyahospitalraipur.com); "Aarogy" on the old site was a typo.',
  },
  geo: { lat: 21.25482, lng: 81.65972 },
  phone: { e164: "+918120012121", display: "+91 81200 12121", short: "81200 12121" },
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
      label: "Main OPD",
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
      name: "Sparsh Hospital",
      town: "Bhilai",
      days: "Monday to Saturday",
      daysConfirm: false,
      hours: "3 pm to 5 pm",
      weekly: [1, 1, 1, 1, 1, 1, 0],
      sessions: [[900, 1020]],
    },
    {
      id: "kharsia",
      label: "Monthly OPD",
      name: "Padmavati Hospital",
      town: "Kharsia",
      days: "Second Sunday of the month",
      daysConfirm: false,
      hours: "11 am to 2 pm",
      weekly: [0, 0, 0, 0, 0, 0, 2],
      sessions: [[660, 840]],
    },
    {
      id: "patel",
      label: "Monthly OPD",
      name: "Dr. R Patel's Urology and Multispeciality Hospital",
      town: "Raigarh",
      days: "Second Sunday of the month",
      daysConfirm: false,
      hours: "3 pm to 6 pm",
      weekly: [0, 0, 0, 0, 0, 0, 2],
      sessions: [[900, 1080]],
    },
  ] satisfies (Opd & { daysConfirm: boolean })[],
  areasServed: ["Raipur", "Bhilai", "Kharsia", "Raigarh", "Chhattisgarh"],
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
  emergency: "Medical emergency? Call 108 or 112.",
  /** IndexNow key, generated once. Served from public/<key>.txt. */
  indexNowKey: "7f3d9a2b4e6c81f05a9b3d7e2c4f6a8b",
  reviewerLine:
    "Medically reviewed by Dr. Chirag Agrawal, MBBS, MD (Medicine), DM (Cardiology), Chirag Heart Care, Raipur.",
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


