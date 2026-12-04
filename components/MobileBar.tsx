"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site, waUrl } from "@/lib/site";
import { pageMessage } from "@/lib/whatsapp";
import { pageTitleOf } from "@/lib/nav";

/**
 * Mobile action bar (below 1024px): Book, Call, WhatsApp. Slides in after the
 * visitor scrolls past the hero, hides while a form field has focus (typing).
 * The WhatsApp button uses the page-title message.
 */
export default function MobileBar({ pageTitle }: { pageTitle?: string }) {
  const pathname = usePathname() ?? "/";
  const [show, setShow] = useState(false);
  const [typing, setTyping] = useState(false);
  const title = pageTitle ?? pageTitleOf(pathname);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && !!t.closest("input, textarea, select, [contenteditable]");
    const onIn = (e: FocusEvent) => {
      if (isField(e.target)) setTyping(true);
    };
    const onOut = (e: FocusEvent) => {
      if (isField(e.target)) setTyping(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  return (
    <nav className={`mbar${show && !typing ? " show" : ""}`} aria-label="Quick actions">
      <Link className="b" href="/book/">
        Book
      </Link>
      <a href={`tel:${site.phone.e164}`} aria-label="Call Chirag Heart Care, also for heart emergencies">Call</a>
      <a href={waUrl(pageMessage(title))} target="_blank" rel="noopener">
        WhatsApp
      </a>
    </nav>
  );
}
