import type { IconName } from "@/components/Icon";
import { DARK_HERO } from "@/lib/generated/hero-map";

/**
 * Primary navigation: the seven links plus the Treatments mega-menu groups
 * (navmenu.py GROUPS), using the real URL slugs from site-plan.md.
 */

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  mega?: boolean;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/about/", label: "About Dr. Chirag", icon: "doc" },
  { href: "/tests/", label: "Tests", icon: "tests" },
  { href: "/treatments/", label: "Treatments", icon: "hf", mega: true },
  { href: "/locations-and-timings/", label: "Locations", icon: "pin" },
  { href: "/health-library/", label: "Health library", icon: "book" },
  { href: "/answers/", label: "Answers", icon: "ans" },
  { href: "/faq/", label: "FAQs", icon: "q" },
];

export interface MegaLink {
  href: string;
  title: string;
  blurb: string;
  icon: IconName;
}

export interface MegaGroup {
  kicker: string;
  items: MegaLink[];
}

export const MEGA_GROUPS: MegaGroup[] = [
  {
    kicker: "Everyday care",
    items: [
      {
        href: "/treatments/high-blood-pressure/",
        title: "High blood pressure",
        blurb: "Targets you can check at home",
        icon: "bp",
      },
      {
        href: "/treatments/cholesterol/",
        title: "Cholesterol",
        blurb: "Read in context, then treated",
        icon: "lipid",
      },
      {
        href: "/treatments/prevention-plan/",
        title: "Prevention plan",
        blurb: "For risk without symptoms",
        icon: "prev",
      },
      {
        href: "/treatments/heart-failure/",
        title: "Heart failure",
        blurb: "Medicines and daily habits",
        icon: "hf",
      },
    ],
  },
  {
    kicker: "The cath lab",
    items: [
      {
        href: "/treatments/coronary-angiography/",
        title: "Angiography",
        blurb: "See inside the arteries",
        icon: "angio",
      },
      {
        href: "/treatments/angioplasty-and-stents/",
        title: "Angioplasty and stents",
        blurb: "Opening a blocked artery",
        icon: "stent",
      },
      {
        href: "/treatments/pacemaker/",
        title: "Pacemaker",
        blurb: "For a slow or paused beat",
        icon: "pace",
      },
    ],
  },
  {
    kicker: "Valves and structure",
    items: [
      {
        href: "/treatments/valve-disease/",
        title: "Valve disease",
        blurb: "Tight or leaky valves",
        icon: "valve",
      },
      {
        href: "/treatments/structural-heart/",
        title: "Structural heart",
        blurb: "Closing holes and gaps",
        icon: "struct",
      },
      {
        href: "/treatments/congenital-heart-disease/",
        title: "Congenital heart",
        blurb: "Born with it, at any age",
        icon: "child",
      },
    ],
  },
];

/**
 * The nav link that should carry the teal pill for a pathname. Detail pages
 * highlight their hub (/tests/ecg/ highlights /tests/).
 */
export function sectionOf(pathname: string): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (p === "/") return "/";
  // Longest match wins so /health-library/x/ still lands on the library tab.
  const hits = NAV.filter((n) => n.href !== "/" && p.startsWith(n.href));
  hits.sort((a, b) => b.href.length - a.href.length);
  return hits[0]?.href ?? "";
}

/**
 * Routes whose top section is a dark hero - the header starts transparent
 * over them (the preview's no-data-solid pages). Everything else, including
 * legal pages and 404, gets the solid header immediately.
 * Keep in sync when new dark-hero pages are added.
 */
export function hasDarkHero(pathname: string): boolean {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return DARK_HERO.has(p);
}

/** Short title for the WhatsApp prefilled message on the mobile bar. */
export function pageTitleOf(pathname: string): string {
  const sec = sectionOf(pathname);
  const label = NAV.find((n) => n.href === sec)?.label;
  if (!sec || !label) return "Chirag Heart Care";
  const p = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (p === sec.slice(0, -1)) return label;
  const last = p.split("/").pop() ?? "";
  const pretty = last.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return pretty ? `${label} · ${pretty}` : label;
}
