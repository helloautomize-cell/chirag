"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import * as Nav from "@radix-ui/react-navigation-menu";
import Icon from "./Icon";
import { MEGA_GROUPS, NAV, hasDarkHero, sectionOf } from "@/lib/nav";
import { useOpdText } from "@/lib/useOpdStatus";
import { site } from "@/lib/site";

/**
 * Fixed site header + Treatments mega menu + full-screen mobile sheet.
 * Mirrors the approved preview's site.js behavior:
 *  - transparent over dark heroes, paper blur after `hero height - 90px`
 *    (or immediately on pages without a hero, the preview's data-solid)
 *  - home keeps the light pill nav from the start (.top.home)
 *  - Radix NavigationMenu gives hover/click open, Esc, arrow keys and
 *    outside-click close for free; the panel keeps the preview's .mgrid look
 *  - burger opens .msheet below 1180px with book/emergency footer
 */

const HERO_SEL = "[data-hero],.ha";

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  window.addEventListener("resize", notify);
  return () => {
    window.removeEventListener("scroll", notify);
    window.removeEventListener("resize", notify);
  };
}

const chevron = (
  <svg
    className="chev"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const arrow = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const EMERGENCY_GROUP = "Heart attack and emergencies";

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const home = pathname === "/" || pathname === "";
  const current = sectionOf(pathname);
  const dark = hasDarkHero(pathname);
  const [open, setOpen] = useState(false);
  const opd = useOpdText();

  const getSnapshot = useCallback(() => {
    if (!dark) return true;
    const hero = document.querySelector(HERO_SEL);
    const h = hero ? Math.max(hero.clientHeight - 90, 0) : 120;
    return window.scrollY > h;
  }, [dark]);
  const getServerSnapshot = useCallback(() => !dark, [dark]);
  const solid = useSyncExternalStore(subscribeScroll, getSnapshot, getServerSnapshot);

  const getScrolled = useCallback(() => window.scrollY > 4, []);
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    getScrolled,
    () => false,
  );

  // collapse the utility bar once the page scrolls; it returns at the top
  useEffect(() => {
    document.documentElement.classList.toggle("ub-off", scrolled);
    return () => document.documentElement.classList.remove("ub-off");
  }, [scrolled]);

  // body lock + color-logo swap while the sheet is open
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  // collapse the Treatments accordion for the next open
  useEffect(() => {
    if (!open) document.querySelector(".mtr")?.removeAttribute("open");
  }, [open]);

  // close on Escape and on browser back/forward
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", () => setOpen(false), { once: true });
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className={`top${home ? " home" : ""}${solid ? " solid" : ""}`} id="top">
        <div className="wrap">
          <Link href="/" className="brand" aria-label="Chirag Heart Care, home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="w" src="/images/brand/chirag-logo-white.svg" alt="Chirag Heart Care" width="120" height="48" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="c" src="/images/brand/chirag-logo.svg" alt="" aria-hidden="true" width="120" height="48" />
          </Link>
          <Nav.Root delayDuration={120} skipDelayDuration={300}>
            <Nav.List className="nav" aria-label="Primary">
              {NAV.map((item) =>
                item.mega ? (
                  <Nav.Item key={item.href} value="treatments">
                    <Nav.Trigger
                      className="mtrig"
                      aria-current={current === item.href ? "true" : undefined}
                    >
                      {item.label}
                      {chevron}
                    </Nav.Trigger>
                    <Nav.Content className="mcontent">
                      <div className="mgrid">
                        <div className="mside">
                          {MEGA_GROUPS.filter((g) => g.kicker === EMERGENCY_GROUP).map((g) => (
                            <div className="mcol memergency" key={g.kicker}>
                              <p className="mk">{g.kicker}</p>
                              <ul>
                                {g.items.map((l) => (
                                  <li key={l.href}>
                                    <Nav.Link asChild>
                                      <Link href={l.href}>
                                        <span className="mi">
                                          <Icon name={l.icon} size={21} />
                                        </span>
                                        <span>
                                          <b>{l.title}</b>
                                          <small>{l.blurb}</small>
                                        </span>
                                      </Link>
                                    </Nav.Link>
                                  </li>
                                ))}
                              </ul>
                              <a className="mtel" href={`tel:${site.phone.e164}`}>
                                <small>Heart emergency? Call</small>
                                <b>{site.phone.display}</b>
                              </a>
                            </div>
                          ))}
                          <Nav.Link asChild>
                            <Link href="/treatments/" className="mfeat">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/images/s-angio.jpg" alt="" loading="lazy" />
                              <span className="mfo">
                                <small>17 treatments</small>
                                <b>From the first tablet to the cath lab</b>
                                <span className="mgo">See all treatments {arrow}</span>
                              </span>
                            </Link>
                          </Nav.Link>
                        </div>
                        {MEGA_GROUPS.filter((g) => g.kicker !== EMERGENCY_GROUP).map((g) => (
                          <div className="mcol" key={g.kicker}>
                            <p className="mk">{g.kicker}</p>
                            <ul>
                              {g.items.map((l) => (
                                <li key={l.href}>
                                  <Nav.Link asChild>
                                    <Link href={l.href}>
                                      <span className="mi">
                                        <Icon name={l.icon} size={20} />
                                      </span>
                                      <span>
                                        <b>{l.title}</b>
                                        <small>{l.blurb}</small>
                                      </span>
                                    </Link>
                                  </Nav.Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </Nav.Content>
                  </Nav.Item>
                ) : (
                  <Nav.Item key={item.href}>
                    <Nav.Link asChild active={current === item.href}>
                      <Link href={item.href}>{item.label}</Link>
                    </Nav.Link>
                  </Nav.Item>
                ),
              )}
            </Nav.List>
          </Nav.Root>
          <Link className="btn btn-red mag" href="/book/">
            Book a visit {arrow}
          </Link>
          <button
            className="burger"
            aria-expanded={open}
            aria-controls="msheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </header>
      <div className="msheet" id="msheet" hidden={!open}>
        <div className="msin">
          <ul className="mmain">
            {NAV.filter((i) => !i.mega).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={current === item.href ? "page" : undefined}
                >
                  <span className="mi">
                    <Icon name={item.icon} size={26} />
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <details className="mtr">
            <summary>
              <span className="mi">
                <Icon name="hf" size={26} />
              </span>
              Treatments
              {chevron}
            </summary>
            <ul>
              {MEGA_GROUPS.flatMap((g) => g.items).map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={close}>
                    <span className="mi">
                      <Icon name={l.icon} size={26} />
                    </span>
                    {l.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/treatments/" className="all" onClick={close}>
                  All treatments {arrow}
                </Link>
              </li>
            </ul>
          </details>
          <div className="msfoot">
            <p className="msopd">{opd}</p>
            <Link className="btn btn-red msbook" href="/book/" onClick={close}>
              Book a visit {arrow}
            </Link>
            <p className="msem">
              Chest pain or breathlessness right now? Call <a href="tel:+918120012121">+91 81200 12121</a>.
              For an ambulance, call <a href="tel:108">108</a> or <a href="tel:112">112</a>.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
