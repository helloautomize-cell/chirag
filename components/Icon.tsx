/**
 * The 16 two-tone icons ported from resources/preview-source/pages/navmenu.py.
 * 24px grid: a tinted fill shape (t), a 1.6px stroke drawing (s) and an
 * optional solid red accent (f). Tint/dot colours come from --ic-tint and
 * --ic-dot so a parent can re-theme (e.g. on the teal hover tile).
 */
export type IconName =
  | "bp"
  | "lipid"
  | "prev"
  | "hf"
  | "angio"
  | "stent"
  | "pace"
  | "valve"
  | "struct"
  | "child"
  | "tests"
  | "home"
  | "doc"
  | "pin"
  | "book"
  | "q";

interface IconDef {
  t: string;
  s: string;
  f?: string;
  tw?: number;
}

export const ICONS: Record<IconName, IconDef> = {
  bp: {
    t: "M4 16a8 8 0 0 1 16 0z",
    s: "M4 16a8 8 0 0 1 16 0M12 16l3.6-4.6M6.3 11.2l1.2.9M12 8v1.5M17.7 11.2l-1.2.9M3 19h18",
    f: "M12 16m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0",
  },
  lipid: {
    t: "M12 3c3.6 4.3 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2.4-6.7 6-11z",
    s: "M12 3c3.6 4.3 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2.4-6.7 6-11z",
    f: "M9.8 15.2m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0M14 12.4m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M13.6 17m-1.1 0a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0",
  },
  prev: {
    t: "M12 3l7 3v5.2c0 4.4-3 8.1-7 9.8-4-1.7-7-5.4-7-9.8V6z",
    s: "M12 3l7 3v5.2c0 4.4-3 8.1-7 9.8-4-1.7-7-5.4-7-9.8V6z",
    f: "M12 15.6s-3.2-2-3.2-4.2a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2.2-3.2 4.2-3.2 4.2z",
  },
  hf: {
    t: "M12 20.5S4 15.6 4 9.6A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 8 2.2c0 6-8 10.9-8 10.9z",
    s: "M12 20.5S4 15.6 4 9.6A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 8 2.2c0 6-8 10.9-8 10.9zM2.5 12.5h5l1.4-2.6 2.2 5 1.6-3.4 1.1 1h7.7",
  },
  angio: {
    t: "M4.5 20.5c2.4-4.6 4.8-6.8 7.6-7.7 3-.9 5.4-3.6 7.4-9.3",
    s: "M4.5 20.5c2.4-4.6 4.8-6.8 7.6-7.7 3-.9 5.4-3.6 7.4-9.3M12.1 12.8c.7 2.3 1.9 4.2 4.4 5.7M9 15.6c-1.6-.4-3.1-1.6-4.2-3.4M15.8 9.6c-1.1-1.7-1.4-3.6-1-5.6",
    f: "M17.6 15.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0",
    tw: 4.2,
  },
  stent: {
    t: "M5.5 9h13a3 3 0 0 1 0 6h-13a3 3 0 0 1 0-6z",
    s: "M5.5 9h13a3 3 0 0 1 0 6h-13a3 3 0 0 1 0-6zM6 9l3 6 3-6 3 6 3-6M6 15l3-6 3 6 3-6 3 6",
  },
  pace: {
    t: "M6.5 6.5h7a5 5 0 0 1 5 5v1a5 5 0 0 1-5 5h-7A2.5 2.5 0 0 1 4 15V9a2.5 2.5 0 0 1 2.5-2.5z",
    s: "M6.5 6.5h7a5 5 0 0 1 5 5v1a5 5 0 0 1-5 5h-7A2.5 2.5 0 0 1 4 15V9a2.5 2.5 0 0 1 2.5-2.5zM18.5 12h1.5a1.5 1.5 0 0 0 1.5-1.5V3.5M6.5 12h2l1.2-2.4 1.8 4.8 1.2-2.4h1.8",
  },
  valve: {
    t: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
    s: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 12V4M12 12l6.9 4M12 12l-6.9 4M12 4c-.6 3.3.2 6.2 0 8M18.9 16c-2.6-2.1-5.5-2.8-6.9-4M5.1 16c2.6-2.1 5.5-2.8 6.9-4",
    f: "M12 12m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0",
  },
  struct: {
    t: "M12 20.5S4 15.6 4 9.6A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 8 2.2c0 6-8 10.9-8 10.9z",
    s: "M12 20.5S4 15.6 4 9.6A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 8 2.2c0 6-8 10.9-8 10.9zM10 11.2v3.6M14 11.2v3.6M10 13h4",
    f: "M9 11.2h2v3.6H9zM13 11.2h2v3.6h-2z",
  },
  child: {
    t: "M9.5 19S3 15 3 10.2A3.4 3.4 0 0 1 9.5 8.4 3.4 3.4 0 0 1 16 10.2c0 4.8-6.5 8.8-6.5 8.8z",
    s: "M9.5 19S3 15 3 10.2A3.4 3.4 0 0 1 9.5 8.4 3.4 3.4 0 0 1 16 10.2c0 4.8-6.5 8.8-6.5 8.8z",
    f: "M17 20.6s-3.8-2.3-3.8-5a2 2 0 0 1 3.8-1 2 2 0 0 1 3.8 1c0 2.7-3.8 5-3.8 5z",
  },
  tests: {
    t: "M3 12h4l2-5 3 10 2.5-7 1.5 2H21",
    s: "M3 12h4l2-5 3 10 2.5-7 1.5 2H21",
    tw: 4.5,
  },
  home: {
    t: "M5 10.5 12 4.5l7 6V20H5z",
    s: "M3.5 11.5 12 4.5l8.5 7M5.5 10v10h13V10M10 20v-5.5h4V20",
  },
  doc: {
    t: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    s: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6",
  },
  pin: {
    t: "M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.4 6.5 11 6.5 11z",
    s: "M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.4 6.5 11 6.5 11z",
    f: "M12 10m-2.2 0a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0",
  },
  book: {
    t: "M4 5.5c2.7-.8 5.4-.6 8 1v13c-2.6-1.6-5.3-1.8-8-1z",
    s: "M4 5.5c2.7-.8 5.4-.6 8 1v13c-2.6-1.6-5.3-1.8-8-1zM20 5.5c-2.7-.8-5.4-.6-8 1v13c2.6-1.6 5.3-1.8 8-1z",
  },
  q: {
    t: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z",
    s: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6",
    f: "M12 16.9m-1.1 0a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0",
  },
};

export default function Icon({
  name,
  size = 26,
  className = "dti",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const d = ICONS[name];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {d.tw ? (
        <path
          d={d.t}
          fill="none"
          stroke="var(--ic-tint)"
          strokeWidth={d.tw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path d={d.t} fill="var(--ic-tint)" />
      )}
      <path
        d={d.s}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {d.f ? <path d={d.f} fill="var(--ic-dot)" /> : null}
    </svg>
  );
}
