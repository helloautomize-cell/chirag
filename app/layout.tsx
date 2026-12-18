import type { Metadata } from "next";
import Script from "next/script";
import { SITE_URL, abs } from "@/lib/seo/url";
import { isIndexable } from "@/lib/indexing";
import { site } from "@/lib/site";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Figtree,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./site-base.css";
import "./globals.css";
import "./press.css";
import MotionRoot from "@/components/MotionRoot";
import ArtDefs from "@/components/art/ArtDefs";
import UtilityBar from "@/components/UtilityBar";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileBar from "@/components/MobileBar";
import { DesktopQuickActions } from "@/components/DesktopQuickActions";
import CookieBanner from "@/components/CookieBanner";
import Analytics from "@/components/Analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CHC_RUNTIME } from "@/lib/chc-runtime";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-var",
  axes: ["opsz"],
  preload: true,
});

const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif-var",
  preload: false,
});

const body = Figtree({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body-var",
  preload: true,
});

const mono = JetBrains_Mono({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-mono-var",
  preload: false,
});

const hindi = Noto_Sans_Devanagari({
  weight: "500",
  subsets: ["devanagari"],
  variable: "--font-hindi-var",
  preload: false,
});

const robots = isIndexable
  ? {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large" as const,
      "max-video-preview": -1,
    }
  : { index: false, follow: false };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: site.brand, template: `%s | ${site.brand}` },
  description:
    "Dr. Chirag Agrawal, interventional cardiologist in Raipur. Heart tests, treatment and follow-up care, explained in plain words.",
  alternates: {
    types: { "application/rss+xml": abs("/health-library/feed.xml") },
  },
  openGraph: {
    locale: "en_IN",
    type: "website",
    siteName: site.brand,
    images: [abs("/images/og-default.jpg")],
  },
  twitter: { card: "summary_large_image" },
  robots,
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${display.variable} ${serif.variable} ${body.variable} ${mono.variable} ${hindi.variable}`}
    >
      <body>
        <style>{`:root{
  --display:"Bricolage Grotesque",var(--font-display-var),system-ui,sans-serif;
  --serif:"Instrument Serif",var(--font-serif-var),Georgia,serif;
  --body:"Figtree",var(--font-body-var),system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"JetBrains Mono",var(--font-mono-var),ui-monospace,Menlo,monospace;
  --hindi:"Noto Sans Devanagari",var(--font-hindi-var),sans-serif;
}`}</style>
        <Script
          id="txt-size"
          strategy="beforeInteractive"
        >{`try{if(window.localStorage.getItem("chc_txt")==="lg")document.documentElement.style.setProperty("zoom","1.125")}catch(e){}`}</Script>
        <a className="skip" href="#main">
          Skip to main content
        </a>
        <script dangerouslySetInnerHTML={{ __html: CHC_RUNTIME }} />
        <ArtDefs />
        <UtilityBar />
        <SiteHeader />
        {children}
        <SiteFooter />
        <MobileBar />
        <DesktopQuickActions />
        <CookieBanner />
        <Analytics />
        <SpeedInsights />
        <MotionRoot />
      </body>
    </html>
  );
}
