/**
 * [CONFIRM] marker: yellow chip in development, hidden in production.
 * `npm run launch-check` fails while any value in lib/site.ts still has one.
 */
export default function Confirm({ children }: { children?: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") return null;
  return <span className="confirm">CONFIRM{children ? ` ${children}` : ""}</span>;
}
