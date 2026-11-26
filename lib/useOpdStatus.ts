"use client";

import { useSyncExternalStore } from "react";
import { mainOpdStatus } from "./hours";

/** Static line served to crawlers and during SSR/first paint. */
const SERVER_OPD_TEXT = "OPD Raipur · Mon to Sat, 11 am to 2 pm and 7 pm to 8 pm";

/**
 * Live IST OPD status line. Server snapshot stays static so SSR HTML never
 * disagrees with the client; the client swaps in the live "Open now" line
 * after hydration and re-checks every minute.
 */
export function useOpdText(): string {
  return useSyncExternalStore(
    (notify) => {
      const t = setInterval(notify, 60_000);
      return () => clearInterval(t);
    },
    () => mainOpdStatus().text,
    () => SERVER_OPD_TEXT,
  );
}
