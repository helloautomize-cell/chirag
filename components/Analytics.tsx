"use client";

import Script from "next/script";
import { useConsent } from "@/lib/consent";

/**
 * GA4, gated on cookie consent (Consent Mode v2). The gtag script and its
 * config mount only after the visitor accepts analytics cookies; nothing
 * phones Google before that. Set NEXT_PUBLIC_GA_ID to enable - without an
 * ID this renders nothing even after consent.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  const c = useConsent();
  if (!GA_ID || c.analytics !== true) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">{`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{
  ad_storage:'denied',
  ad_user_data:'denied',
  ad_personalization:'denied',
  analytics_storage:'denied'
});
gtag('consent','update',{ analytics_storage:'granted' });
gtag('js', new Date());
gtag('config', '${GA_ID}');
`}</Script>
    </>
  );
}
