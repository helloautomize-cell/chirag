/**
 * JSON-LD plumbing. The typed per-page @graph builder lives in
 * lib/seo/schema.ts (Phase 3); this file keeps the Crumb shape used by the
 * visible Breadcrumbs component and the JsonLd emit element.
 */

export interface Crumb {
  name: string;
  /** path or absolute URL; paths are resolved against the site origin */
  url: string;
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}
