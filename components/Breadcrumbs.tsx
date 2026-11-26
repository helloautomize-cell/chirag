import Link from "next/link";
import type { Crumb } from "@/lib/schema";

const sep = (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m9 6 6 6-6 6" />
  </svg>
);

/**
 * Visible breadcrumb trail only - the matching BreadcrumbList JSON-LD lives
 * inside the page's single @graph (lib/seo/schema.ts). Home is prepended;
 * the last item renders as text with aria-current.
 */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "Home", url: "/" }, ...items];
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {all.map((c, i) => (
          <li key={`${c.url}-${i}`}>
            {i > 0 && sep}
            {i < all.length - 1 ? (
              <Link href={c.url}>{c.name}</Link>
            ) : (
              <span aria-current="page">{c.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
