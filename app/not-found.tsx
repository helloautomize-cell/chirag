import type { Metadata } from "next";
import { Btn } from "@/components/Buttons";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

/**
 * Branded 404: calm, on-paper, with the three routes that answer most
 * questions plus the emergency line. noindexed via metadata.
 */
export default function NotFound() {
  return (
    <main id="main">
      <section className="nf">
        <div className="wrap">
          <p className="nk">404 · Page not found</p>
          <h1>
            This page <span className="it">is not here.</span>
          </h1>
          <p className="lead">
            The link may be old or mistyped. These three pages answer most questions about heart
            tests, treatments and appointments in Raipur.
          </p>
          <div className="nfrow">
            <Btn href="/tests/" variant="line">
              Heart tests
            </Btn>
            <Btn href="/treatments/" variant="line">
              Treatments
            </Btn>
            <Btn href="/book/" variant="red">
              Book a visit
            </Btn>
          </div>
          <p className="nsem">
            Heart emergency? Call Chirag Heart Care: <a href="tel:+918120012121">+91 81200 12121</a>.
            Ambulance: <a href="tel:108">108</a> / <a href="tel:112">112</a>.
          </p>
        </div>
      </section>
    </main>
  );
}
