import type { PreviewDoc } from "@/lib/preview";
import RunPageScript from "./RunPageScript";

// The preview's yellow pending-data chips never ship to production users.
const CONFIRM_RE = /<span class="confirm">[^<]*<\/span>/g;

/**
 * Renders one approved-preview page inside the app shell: svg defs + the
 * extracted <main> markup + the page's own style sheet (React hoists it
 * to <head>) + its page script, which RunPageScript runs once per mount.
 */
export default function PreviewPage({ doc }: { doc: PreviewDoc }) {
  const prod = process.env.NODE_ENV === "production";
  const html = prod ? doc.html.replace(CONFIRM_RE, "") : doc.html;
  // some page scripts re-inject the chip via innerHTML; strip those too
  const script = prod ? doc.script.replace(CONFIRM_RE, "") : doc.script;
  return (
    <>
      <style
        href={`pv:${doc.url}`}
        precedence="default"
        dangerouslySetInnerHTML={{ __html: doc.css }}
      />
      <main
        id="main"
        dangerouslySetInnerHTML={{ __html: doc.defs + html }}
      />
      {script ? <RunPageScript url={doc.url} code={script} /> : null}
    </>
  );
}
