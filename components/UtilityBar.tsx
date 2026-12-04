"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/lib/site";
import { useOpdText } from "@/lib/useOpdStatus";

/**
 * Thin utility strip pinned above the fixed header: emergency line, today's
 * OPD status (IST), phone number, and the A/A+ text-size switch. The switch
 * zooms the root element to 112.5% and persists in localStorage; a tiny
 * beforeInteractive script in the layout reapplies it before paint.
 */

const TXT_KEY = "chc_txt";
const txtListeners = new Set<() => void>();
let txtLg = false;
let txtHydrated = false;

function applyTxt(lg: boolean) {
  const s = document.documentElement.style;
  if (lg) s.setProperty("zoom", "1.125");
  else s.removeProperty("zoom");
}

function hydrateTxt() {
  if (txtHydrated || typeof window === "undefined") return;
  txtHydrated = true;
  try {
    txtLg = window.localStorage.getItem(TXT_KEY) === "lg";
  } catch {
    txtLg = false;
  }
  applyTxt(txtLg);
}

function setTxt(lg: boolean) {
  txtLg = lg;
  applyTxt(lg);
  try {
    if (lg) window.localStorage.setItem(TXT_KEY, "lg");
    else window.localStorage.removeItem(TXT_KEY);
  } catch {
    // private mode - session-only is fine
  }
  txtListeners.forEach((l) => l());
}

function useTextZoom(): boolean {
  return useSyncExternalStore(
    (notify) => {
      hydrateTxt();
      txtListeners.add(notify);
      return () => {
        txtListeners.delete(notify);
      };
    },
    () => txtLg,
    () => false,
  );
}

export default function UtilityBar() {
  const opd = useOpdText();
  const lg = useTextZoom();
  return (
    <div className="ubar">
      <div className="wrap ubin">
        <p className="ub-em">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12h4l2-5 3 10 2.5-7 1.5 2H21" />
          </svg>
          <span className="ub-full">
            <b>Heart emergency?</b> Call Chirag Heart Care:{' '}
            <a href={`tel:${site.phone.e164}`}>{site.phone.display}</a> · Ambulance:{' '}
            <a href="tel:108">108</a> / <a href="tel:112">112</a>
          </span>
          <span className="ub-short">
            Heart emergency: <a href={`tel:${site.phone.e164}`}>{site.phone.short}</a>
          </span>
        </p>
        <div className="ub-right">
          <p className="ub-opd">{opd}</p>
          <a className="ub-phone" href={`tel:${site.phone.e164}`}>
            {site.phone.display}
          </a>
          <div className="tsw" role="group" aria-label="Text size">
            <button type="button" aria-pressed={!lg} onClick={() => setTxt(false)}>
              A
            </button>
            <button type="button" aria-pressed={lg} onClick={() => setTxt(true)}>
              A+
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
