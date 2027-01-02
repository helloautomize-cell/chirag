import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allPages, getPage, mdPath, modifiedDate } from "@/lib/content";
import { site } from "@/lib/site";
import { abs } from "@/lib/seo/url";
import { buildGraph } from "@/lib/seo/schema";
import { JsonLd } from "@/lib/schema";
import { previewFor } from "@/lib/preview";
import PreviewPage from "@/components/PreviewPage";

/**
 * Every content route except "/": all 34 remaining pages
 * are statically generated from resources/content at build time, rendered
 * with the approved preview's markup inside the app shell.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return allPages()
    .filter((p) => p.url !== "/")
    .map((p) => ({ slug: p.slug }));
}

function pageFor(slug: string[] | undefined) {
  if (!slug) return undefined;
  return getPage(`/${slug.join("/")}/`);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = pageFor(slug);
  if (!page) return {};
  return {
    title: { absolute: page.fm.title },
    description: page.fm.description,
    alternates: {
      canonical: page.url,
      types: { "text/markdown": abs(mdPath(page.url)) },
    },
    openGraph: {
      siteName: site.brand,
      locale: "en_IN",
      title: page.fm.title,
      description: page.fm.description,
      url: abs(page.url),
      type: page.fm.type === "post" ? "article" : "website",
      images: [abs(page.fm.ogImage)],
      ...(page.fm.type === "post" && page.datePublished
        ? { publishedTime: page.datePublished, modifiedTime: modifiedDate(page) }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: page.fm.title,
      description: page.fm.description,
      images: [abs(page.fm.ogImage)],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const page = pageFor(slug);
  if (!page) notFound();
  const doc = previewFor(page.url);
  if (!doc) notFound();
  return (
    <>
      <JsonLd data={buildGraph(page)} />
      <PreviewPage doc={doc} page={page} />
    </>
  );
}
