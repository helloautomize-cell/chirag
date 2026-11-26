import type { ContentPage as Page } from "@/lib/content";
import { buildGraph } from "@/lib/seo/schema";
import { JsonLd } from "@/lib/schema";
import Breadcrumbs from "@/components/Breadcrumbs";

/**
 * Phase 3 temporary template: Phase 2 shell + the page body as prose.
 * Every markdown word reaches the server HTML; real templates arrive in
 * Phase 4. The body's own `#` heading is the page's single H1.
 */
export default function ContentPage({ page }: { page: Page }) {
  const crumbs =
    page.url === "/"
      ? []
      : page.slug.length > 1
        ? [
            {
              name:
                page.slug[0] === "tests"
                  ? "Tests"
                  : page.slug[0] === "treatments"
                    ? "Treatments"
                    : "Health library",
              url: `/${page.slug[0]}/`,
            },
            { name: page.fm.seoTitleBase, url: page.url },
          ]
        : [{ name: page.fm.seoTitleBase, url: page.url }];
  return (
    <main id="main" className="cpage">
      <div className="wrap">
        {crumbs.length > 0 && <Breadcrumbs items={crumbs} />}
        <article className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
      </div>
      <JsonLd data={buildGraph(page)} />
    </main>
  );
}
