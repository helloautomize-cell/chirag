import { site, waUrl } from "./site";

/** WhatsApp message for the mobile action bar, built from the page title. */
export function pageMessage(pageTitle: string): string {
  return `Hello Dr. Chirag Agrawal, I would like to ask about this page: ${pageTitle}`;
}

/** "Ask about this" message for a named service or topic. */
export function askAboutMessage(subject: string): string {
  return `Hello Dr. Chirag Agrawal, I would like to ask about this: ${subject}`;
}

/* ------------------------------------------------------------------ */
/* Booking: canonical validation + message builder (M6, M2 9.1).        */
/* The extracted page scripts build the same message live for the       */
/* preview; this is the shared implementation for the no-JS POST path,  */
/* the runtime's guardian splice and tests.                             */
/* ------------------------------------------------------------------ */

export interface BookingValues {
  name: string;
  age: string;
  city: string;
  /** Visit type: "First visit" | "Follow-up" | "Second opinion" (book wizard). */
  visit?: string;
  /** OPD id from site.opd (book) or a free-text place label (home select). */
  place: string;
  /** YYYY-MM-DD, may be empty ("Flexible"). */
  day?: string;
  /** "Morning" | "Evening" | "Either" (Raipur only). */
  session?: string;
  /** Reason labels (chips on book, select on home). */
  reasons?: string[];
  note?: string;
  consent: boolean;
  /** Patient is under 18 - guardian fields then apply. */
  minor?: boolean;
  guardian?: string;
  /** Honeypot - bots fill it, humans never see it. */
  website?: string;
}

export interface BookingError {
  field: string;
  message: string;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** One-line field value: trimmed, formatting chars stripped, capped. */
export function cleanField(value: string | undefined, cap = 200): string {
  return (value ?? "")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, cap);
}

/** True when the OPD runs on the given day-of-week/date (IST). */
export function opdRunsOn(placeId: string, day: number, dateOfMonth: number): boolean {
  const o = site.opd.find((p) => p.id === placeId);
  if (!o) return true; // free-text place: no day rule to enforce
  if (o.weekly[6] === 2) return day === 0 && dateOfMonth >= 8 && dateOfMonth <= 14;
  return o.weekly[day === 0 ? 6 : day - 1] === 1;
}

function istDay(d: Date): { day: number; date: number; ymd: string } {
  const ist = new Date(d.getTime() + (330 + d.getTimezoneOffset()) * 60000);
  return {
    day: ist.getDay(),
    date: ist.getDate(),
    ymd: ist.toISOString().slice(0, 10),
  };
}

export function formatBookingDate(ymd: string): string {
  if (!ymd) return "Flexible";
  const d = new Date(`${ymd}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function opdLabel(place: string): string {
  const o = site.opd.find((p) => p.id === place);
  if (o) {
    const town = o.town.startsWith("[CONFIRM") ? "" : `, ${o.town}`;
    return `${o.name}${town}`;
  }
  return cleanField(place, 120);
}

/** Shared validation (M6 step 1 + under-18 rules from pack 13.11). */
export function validateBooking(v: BookingValues): BookingError[] {
  const errors: BookingError[] = [];
  const name = cleanField(v.name, 80);
  const age = cleanField(v.age, 10);
  const guardian = cleanField(v.guardian ?? "", 80);

  if (name.length < 2 || name.length > 80) {
    errors.push({ field: "f-name", message: "Please write the patient's name." });
  }

  const ageNum = Number.parseInt(age, 10);
  const isMinor =
    v.minor === true ||
    (Number.isFinite(ageNum) && ageNum > 0 && ageNum < 18);

  if (isMinor && !v.minor) {
    errors.push({
      field: "f-minor",
      message: "For a patient under 18, please tick the under-18 box and add a parent or guardian.",
    });
  }
  if (isMinor && v.minor && guardian.length < 2) {
    errors.push({
      field: "f-guard",
      message: "Please write the parent or guardian's name.",
    });
  }

  if (v.day) {
    const picked = new Date(`${v.day}T00:00:00Z`);
    if (Number.isNaN(picked.getTime())) {
      errors.push({ field: "f-day", message: "Please choose a valid date." });
    } else {
      const today = istDay(new Date());
      const max = istDay(new Date(Date.now() + 60 * 864e5));
      if (v.day < today.ymd) {
        errors.push({ field: "f-day", message: "Please choose today or a coming day." });
      } else if (v.day > max.ymd) {
        errors.push({
          field: "f-day",
          message: "Please choose a date within the next 60 days.",
        });
      } else {
        const day = picked.getUTCDay();
        const dom = picked.getUTCDate();
        if (!opdRunsOn(v.place, day, dom)) {
          const o = site.opd.find((p) => p.id === v.place);
          const msg =
            o && o.weekly[6] === 2
              ? `${site.person.name}'s ${o.town.startsWith("[CONFIRM") ? "OPD" : o.town} OPD runs on the second Sunday of the month. Please choose that day.`
              : `${site.person.name} does not consult on ${DAY_NAMES[day]}s. Please choose another day.`;
          errors.push({ field: "f-day", message: msg });
        }
      }
    }
  }

  if (!v.consent) {
    errors.push({
      field: "f-ok",
      message: "Please tick the consent box so the clinic can contact you.",
    });
  }
  return errors;
}

/** Canonical booking message (M6 step 2 / M2 9.1). */
export function buildBookingMessage(v: BookingValues): string {
  const name = cleanField(v.name, 80) || "...";
  const age = cleanField(v.age, 10);
  const city = cleanField(v.city, 80);
  const guardian = cleanField(v.guardian ?? "", 80);
  const note = cleanField(v.note ?? "", 120);

  const lines = [
    `Hello ${site.person.name}, I would like to request an appointment.`,
    "",
    `*Patient:* ${name}`,
  ];
  if (age) lines.push(`*Age:* ${age} years`);
  if (city) lines.push(`*Coming from:* ${city}`);
  if (v.minor && guardian) lines.push(`*Guardian:* ${guardian}`);
  if (v.visit) lines.push(`*Visit:* ${cleanField(v.visit, 60)}`);

  const sess = cleanField(v.session ?? "", 40);
  const dayText = formatBookingDate(v.day ?? "");
  lines.push(
    `*Where:* ${opdLabel(v.place)}`,
    `*Preferred day:* ${sess && v.place === "raipur" ? `${dayText} (${sess.toLowerCase()})` : dayText}`,
  );

  const reasons = (v.reasons ?? [])
    .map((r) => cleanField(r, 80))
    .filter(Boolean);
  if (reasons.length) lines.push(`*Reason:* ${reasons.join(", ")}`);
  if (note) lines.push(`*Note:* ${note}`);

  lines.push("", "I agree to be contacted about this appointment.");
  if (v.minor) {
    lines.push(
      "I am the patient's parent or guardian, and I agree to be contacted about this appointment.",
    );
  }
  lines.push(`Sent from ${site.domain}`);
  return lines.join("\n").slice(0, 1500);
}

/** Full wa.me URL for a booking submission. */
export function bookingWhatsappUrl(v: BookingValues): string {
  return waUrl(buildBookingMessage(v));
}

/** Generic booking message for the no-JS / fallback link. */
export function genericBookingMessage(): string {
  return `Hello ${site.person.name}, I would like to request an appointment. I will share the patient's details here.`;
}

export { waUrl };
