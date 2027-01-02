import type { Metadata } from "next";
import { getPage, mdPath } from "@/lib/content";
import { site } from "@/lib/site";
import { abs } from "@/lib/seo/url";
import { buildGraph } from "@/lib/seo/schema";
import { JsonLd } from "@/lib/schema";
import { previewFor } from "@/lib/preview";
import PreviewPage from "@/components/PreviewPage";

/** Home renders the approved preview's index markup inside the app shell. */
const page = getPage("/");
const doc = previewFor("/");

export const metadata: Metadata = {
  title: { absolute: page?.fm.title ?? "Chirag Heart Care" },
  description: page?.fm.description,
  alternates: {
    canonical: "/",
    types: { "text/markdown": abs(mdPath("/")) },
  },
  openGraph: page
    ? {
        siteName: site.brand,
        locale: "en_IN",
        title: page.fm.title,
        description: page.fm.description,
        url: abs("/"),
        images: [abs(page.fm.ogImage)],
      }
    : undefined,
  twitter: page
    ? {
        card: "summary_large_image",
        title: page.fm.title,
        description: page.fm.description,
        images: [abs(page.fm.ogImage)],
      }
    : undefined,
};

export default function Home() {
  if (!page || !doc) return null;
  return (
    <>
      <JsonLd data={buildGraph(page)} />
      <PreviewPage doc={doc} page={page} />
    </>
  );
}
