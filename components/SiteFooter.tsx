import Link from "next/link";
import { site } from "@/lib/site";
import { CookieReopen } from "./CookieBanner";

/**
 * Site footer (site-plan.md): brand block, Find out (tests), Treat
 * (treatments), Visit + the 7 patient-information pages, then the bottom bar
 * with the © line and the "Powered by Automize Media Labs" credit.
 */
export default function SiteFooter() {
  return (
    <footer className="ft">
      <div className="wrap">
        <p className="bigline">
          Heart care in
          <br />
          Raipur and <span className="it">Bhilai.</span>
        </p>
        <div className="fcols">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="flogo"
              src="/images/brand/chirag-logo-white.svg"
              alt="Chirag Heart Care"
              width="120"
              height="48"
            />
            <p>
              {site.person.name}, {site.person.qualifications}
            </p>
            <p style={{ marginTop: 10 }}>
              {site.address.hospital}, {site.address.street}, {site.address.city} {site.address.postal}
            </p>
            {site.opd.map((o) => (
              <p key={o.id}>
                {o.town}: {o.days}, {o.hours}
              </p>
            ))}
            <p style={{ marginTop: 10 }}>
              <a className="ftem" href={`tel:${site.phone.e164}`}>
                Heart emergency: {site.phone.display}
              </a>
            </p>
            <p>
              Ambulance: <a href="tel:108">108</a> / <a href="tel:112">112</a>
            </p>
            <p className="fsoc">
              <a href={site.profiles.googleBusiness} target="_blank" rel="noopener">
                Google Maps
              </a>
              <a href={site.profiles.facebook} target="_blank" rel="noopener">
                Facebook
              </a>
              <a href={site.profiles.instagram} target="_blank" rel="noopener">
                Instagram
              </a>
            </p>
          </div>
          <div>
            <p className="fth">Find out</p>
            <ul>
              <li>
                <Link href="/tests/ecg/">ECG</Link>
              </li>
              <li>
                <Link href="/tests/2d-echo/">2D Echo</Link>
              </li>
              <li>
                <Link href="/tests/treadmill-test-tmt/">TMT</Link>
              </li>
              <li>
                <Link href="/tests/24-hour-bp-monitoring/">24 hour BP</Link>
              </li>
              <li>
                <Link href="/tests/color-doppler/">Color Doppler</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="fth">Treat</p>
            <ul>
              <li>
                <Link href="/treatments/high-blood-pressure/">Blood pressure</Link>
              </li>
              <li>
                <Link href="/treatments/cholesterol/">Cholesterol</Link>
              </li>
              <li>
                <Link href="/treatments/coronary-angiography/">Angiography</Link>
              </li>
              <li>
                <Link href="/treatments/angioplasty-and-stents/">Angioplasty</Link>
              </li>
              <li>
                <Link href="/treatments/pacemaker/">Pacemaker</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="fth">Visit</p>
            <ul>
              <li>
                <Link href="/about/">About Dr. Chirag</Link>
              </li>
              <li>
                <Link href="/in-the-news/">In the news</Link>
              </li>
              <li>
                <Link href="/locations-and-timings/">Locations and timings</Link>
              </li>
              <li>
                <Link href="/book/">Book a visit</Link>
              </li>
              <li>
                <Link href="/faq/">Questions</Link>
              </li>
              <li>
                <Link href="/health-library/">Health library</Link>
              </li>
            </ul>
          </div>
          <div className="fpat">
            <p className="fth">Patient information</p>
            <ul>
              <li>
                <Link href="/privacy-policy/">Privacy policy</Link>
              </li>
              <li>
                <Link href="/terms-of-use/">Terms of use</Link>
              </li>
              <li>
                <Link href="/medical-disclaimer/">Medical disclaimer</Link>
              </li>
              <li>
                <Link href="/editorial-policy/">Editorial policy</Link>
              </li>
              <li>
                <Link href="/patient-rights/">Patient rights</Link>
              </li>
              <li>
                <Link href="/appointments-and-refunds/">Appointments and refunds</Link>
              </li>
              <li>
                <Link href="/accessibility/">Accessibility</Link>
              </li>
              <li>
                <CookieReopen />
              </li>
            </ul>
          </div>
        </div>
        <div className="fbar">
          <span>© 2026 {site.brand}. {site.person.registration}. For education. It does not replace a consultation.</span>
          <span>
            Powered by{" "}
            <a href={site.agency.url} target="_blank" rel="noopener">
              Automize Media Labs
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
