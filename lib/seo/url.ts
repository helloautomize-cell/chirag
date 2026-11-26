/**
 * Canonical site origin. NEXT_PUBLIC_SITE_URL overrides for preview deploys;
 * the production domain is the default. Never has a trailing slash.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://chiragheartcare.com").replace(
  /\/+$/,
  "",
);

/** Absolute URL for a site path: abs("/tests/ecg/") -> "https://chiragheartcare.com/tests/ecg/" */
export function abs(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
