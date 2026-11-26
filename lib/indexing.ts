/**
 * True only on the production deployment. Previews and local builds stay
 * noindex; NEXT_PUBLIC_ALLOW_INDEXING can force indexing on a preview.
 */
export const isIndexable =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
