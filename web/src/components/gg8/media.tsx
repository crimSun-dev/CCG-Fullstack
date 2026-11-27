// Shared pieces for the GG8 pages: the responsive deck image, the tee and arrow marks, and a
// display line that keeps hyphenated words whole.

export function Img({
  src,
  alt,
  sizes,
  className,
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={`${src}-1600.webp`}
      srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

export function Tee() {
  return (
    <svg viewBox="0 0 14 18" aria-hidden="true">
      <circle cx="7" cy="4" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 8.5h10L8 11v6H6v-6z" fill="currentColor" />
    </svg>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 18 12" aria-hidden="true">
      <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

// "ONE DAY. LONG-TERM VALUE." never breaks at the hyphen; the text itself is unchanged.
export function KeepWhole({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          {w.includes("-") ? <span className="gg8-nobreak">{w}</span> : w}
        </span>
      ))}
    </>
  );
}

// A labelled run of tags. The separators stay as text, so the line still reads (and matches) as
// one sentence: "Potential themes: Leadership • Strategy • …".
export function Tags({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <p className="gg8-tags">
      <span className="gg8-tags__label">{label}:</span>{" "}
      {items.map((t, i) => (
        <span key={t} style={{ display: "contents" }}>
          {i > 0 && <span className="gg8-tags__sep"> • </span>}
          <span className="gg8-tags__item">{t}</span>
        </span>
      ))}
    </p>
  );
}
