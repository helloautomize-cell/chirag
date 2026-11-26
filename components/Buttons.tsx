import Link from "next/link";
import { site, waUrl } from "@/lib/site";

export function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function WaMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.2.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z" />
    </svg>
  );
}

type Variant = "red" | "line" | "ghost" | "hb-line" | "wa";

const CLS: Record<Variant, string> = {
  red: "btn btn-red",
  line: "btn btn-line",
  ghost: "btn btn-ghost",
  "hb-line": "btn hb-line",
  wa: "btn btn-wa",
};

interface BtnProps {
  href: string;
  variant?: Variant;
  children: React.ReactNode;
  arrow?: boolean;
  className?: string;
  external?: boolean;
}

/** Pill button in the preview's five roles. Use external for wa.me/tel links. */
export function Btn({
  href,
  variant = "red",
  children,
  arrow = true,
  className,
  external,
}: BtnProps) {
  const cls = `${CLS[variant]} mag${className ? ` ${className}` : ""}`;
  const inner = (
    <>
      {children}
      {arrow ? <ArrowIcon /> : null}
    </>
  );
  if (external) {
    return (
      <a className={cls} href={href} target="_blank" rel="noopener">
        {inner}
      </a>
    );
  }
  return (
    <Link className={cls} href={href}>
      {inner}
    </Link>
  );
}

/** Book a visit: internal /book/ link (WhatsApp hand-off lives there). */
export function BookBtn({
  variant = "red",
  children = "Book a visit",
}: {
  variant?: Variant;
  children?: React.ReactNode;
}) {
  return (
    <Btn href="/book/" variant={variant}>
      {children}
    </Btn>
  );
}

/** Call link to the clinic phone (display +91 81200 12121). */
export function CallBtn({
  variant = "hb-line",
  children,
}: {
  variant?: Variant;
  children?: React.ReactNode;
}) {
  return (
    <Btn href={`tel:${site.phone.e164}`} variant={variant} arrow={false}>
      {children ?? `Call ${site.phone.short}`}
    </Btn>
  );
}

/** Direct WhatsApp link with a prefilled message. */
export function WaBtn({
  message,
  variant = "ghost",
  children = "Ask on WhatsApp",
}: {
  message: string;
  variant?: Variant;
  children?: React.ReactNode;
}) {
  return (
    <a className={`${CLS[variant]} mag`} href={waUrl(message)} target="_blank" rel="noopener">
      {children}
    </a>
  );
}
