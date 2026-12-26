/**
 * lib/booking-context.ts - page -> booking prefill (kit M2).
 * When a visitor reaches a booking form from a service page, the form gets
 * context from that page. The approved forms collect the reason as concern
 * chips (book wizard) or a concern select (home card), so a service name the
 * option list does not contain goes into the note field instead.
 */

export interface BookingContext {
  /** Short service/topic name - goes to the note field when it exists. */
  note?: string;
  /** Exact reason option text - pressed/selected when the option exists. */
  reason?: string;
}

export const BOOKING_CONTEXT: Record<string, BookingContext> = {
  // tests
  "/tests/ecg/": { note: "ECG" },
  "/tests/2d-echo/": { note: "2D Echo" },
  "/tests/treadmill-test-tmt/": { note: "Treadmill test (TMT)" },
  "/tests/24-hour-bp-monitoring/": {
    note: "24-hour BP monitoring",
    reason: "High blood pressure",
  },
  "/tests/holter-monitoring/": { note: "Holter monitoring", reason: "Palpitations" },
  "/tests/color-doppler/": { note: "Color Doppler" },
  "/tests/coronary-risk-check/": { note: "Coronary risk check", reason: "Heart check-up" },
  // treatments
  "/treatments/angiography/": { note: "Coronary angiography" },
  "/treatments/angioplasty-and-stents/": { note: "Angioplasty and stents" },
  "/treatments/pacemaker/": { note: "Pacemaker" },
  "/treatments/heart-failure/": {
    note: "Heart failure care",
    reason: "Breathlessness",
  },
  "/treatments/valve-disease/": { note: "Valve disease" },
  "/treatments/hypertension/": { note: "Blood pressure care", reason: "High blood pressure" },
  "/treatments/cholesterol/": { note: "Cholesterol care", reason: "Cholesterol" },
  "/treatments/preventive-cardiology/": {
    note: "Preventive heart check",
    reason: "Heart check-up",
  },
  "/treatments/structural-heart/": { note: "Structural heart care" },
  "/treatments/congenital-heart-disease/": { note: "Congenital heart care" },
  // library
  "/health-library/chest-pain-warning-signs/": {
    reason: "Chest discomfort on walking",
  },
  "/health-library/blood-pressure-numbers/": { reason: "High blood pressure" },
  "/health-library/ecg-test-guide/": { note: "ECG" },
};

/** Context for a pathname (trailing-slash tolerant). */
export function bookingContextFor(pathname: string | undefined | null): BookingContext | undefined {
  if (!pathname) return undefined;
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return BOOKING_CONTEXT[p] ?? BOOKING_CONTEXT[p.slice(0, -1)];
}
