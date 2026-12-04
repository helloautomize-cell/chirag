/**
 * OPD open-now status, computed in IST (UTC+5:30) from the sessions in
 * lib/site.ts. Same arithmetic as the approved preview's openNow().
 */
import { site } from "./site";

export function istNow(from: Date = new Date()): Date {
  return new Date(from.getTime() + (330 + from.getTimezoneOffset()) * 60000);
}

export interface OpenStatus {
  open: boolean;
  /** e.g. "Open now at Chirag Heart Care, Raipur, until 2 pm" or "Opens today at 7 pm in Raipur". */
  text: string;
  /** JS day of week in IST (0 = Sunday). */
  day: number;
}

function fmtMinutes(m: number): string {
  const h = Math.floor(m / 60);
  const ap = h >= 12 ? "pm" : "am";
  return `${h % 12 || 12} ${ap}`;
}

/**
 * Live status for the main Raipur OPD. Falls back to the static hours line
 * when the clinic is closed, so the text is always true.
 */
export function mainOpdStatus(from: Date = new Date()): OpenStatus {
  const d = istNow(from);
  const day = d.getDay();
  const mins = d.getHours() * 60 + d.getMinutes();
  const raipur = site.opd[0];
  let on: [number, number] | null = null;
  let nx: [number, number] | null = null;
  if (day >= 1 && day <= 6) {
    for (const s of raipur.sessions) {
      if (mins >= s[0] && mins < s[1]) on = s;
      if (mins < s[0] && !nx) nx = s;
    }
  }
  if (on) return { open: true, text: `Open now at Chirag Heart Care, Raipur, until ${fmtMinutes(on[1])}`, day };
  const text = nx
    ? `Opens today at ${fmtMinutes(nx[0])} at Chirag Heart Care, Raipur`
    : `OPD Raipur · Mon to Sat, ${raipur.hours.replace(" and ", ", ")}`;
  return { open: false, text, day };
}

export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
