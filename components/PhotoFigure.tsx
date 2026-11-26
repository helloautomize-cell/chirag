/**
 * PhotoFigure (.pslot): a photo slot with the dashed placeholder state and the
 * filled state. Aspect ratio fixed per slot so there is no layout shift.
 */
export function PhotoFigure({
  src,
  alt,
  ratio = "4/5",
  name,
  file,
  tag,
}: {
  src?: string;
  alt?: string;
  ratio?: string;
  name?: string;
  file?: string;
  tag?: string;
}) {
  if (src) {
    return (
      <figure className="pslot has" style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt ?? ""} loading="lazy" />
      </figure>
    );
  }
  return (
    <figure className="pslot" style={{ aspectRatio: ratio }}>
      {tag ? <span className="ptag">{tag}</span> : null}
      <span className="pcam" aria-hidden="true">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </span>
      {name ? <span className="pn">{name}</span> : null}
      {file ? <span className="pf">{file}</span> : null}
    </figure>
  );
}
