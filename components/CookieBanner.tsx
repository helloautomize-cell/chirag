"use client";

import Link from "next/link";
import { useState } from "react";
import { consent, useConsent } from "@/lib/consent";

/**
 * Cookie notice: Accept / Decline / Settings. Persisted under `chc_consent`;
 * Analytics (GA4) mounts only after consent. On mobile it floats above the
 * action bar. The footer "Cookie settings" button reopens it in the
 * settings view.
 */
export default function CookieBanner() {
  const c = useConsent();
  const [analytics, setAnalytics] = useState(true);
  if (!c.open) return null;
  return (
    <div className="ckb" role="dialog" aria-label="Cookie notice">
      <p className="ckk">Cookies on this site</p>
      <p className="ckt">
        We use cookies that keep the site working and, only if you allow, anonymous analytics that
        help us improve it. See our <Link href="/privacy-policy/">privacy policy</Link>.
      </p>
      {c.settings && (
        <div className="ckset">
          <label className="ckrow">
            <input type="checkbox" checked readOnly disabled />
            Necessary cookies
            <span className="tag">Always on</span>
          </label>
          <label className="ckrow">
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
            />
            Analytics cookies
            <span className="tag">Optional</span>
          </label>
          <button
            type="button"
            className="btn btn-red cksave"
            onClick={() => consent.save(analytics)}
          >
            Save choices
          </button>
        </div>
      )}
      <div className="ckbtns">
        <button type="button" className="btn btn-red" onClick={() => consent.accept()}>
          Accept
        </button>
        <button type="button" className="btn btn-line" onClick={() => consent.decline()}>
          Decline
        </button>
        <button
          type="button"
          className="ckghost"
          onClick={() => consent.setSettingsView(!c.settings)}
        >
          Settings
        </button>
      </div>
    </div>
  );
}

/** Footer "Cookie settings" button - reopens the banner in settings view. */
export function CookieReopen() {
  return (
    <button type="button" className="cklink" onClick={() => consent.showSettings()}>
      Cookie settings
    </button>
  );
}
