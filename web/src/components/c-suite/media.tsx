import type { CSSProperties } from "react";
import { photoById, photoPath, publishedWidths } from "@/content/photos";

// Shared pieces for the C-Suite pages: the event photograph, the tee and arrow marks, and a
// display line that keeps hyphenated words whole.

/** The focal region's centre as object-position, so a slot that crops never cuts through it. */
export function focalPosition(focal: { x: number; y: number; w: number; h: number }): string {
  return `${((focal.x + focal.w / 2) * 100).toFixed(1)}% ${((focal.y + focal.h / 2) * 100).toFixed(1)}%`;
}

/**
 * One golf frame from the photo registry (content/photos.ts): its pre-built WebP widths in srcset,
 * its size declared so nothing shifts, lazy unless it is in the first screen. The slot's own CSS
 * sets the shape; the section adopts none of CCG's photo styling.
 */
export function Shot({
  id,
  sizes,
  className,
  priority,
  decorative,
}: {
  id: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** For a frame that only sets a scene behind another image. */
  decorative?: boolean;
}) {
  const photo = photoById(id);
  if (photo.kind === "portrait" || photo.kind === "logo" || photo.topic !== "golf") {
    throw new Error(`${id} is not a golf frame`);
  }
  const widths = publishedWidths(photo);
  const top = widths[widths.length - 1];
  const fallback = widths.find((w) => w >= 960) ?? top;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-built WebP, as on the rest of the site
    <img
      className={className}
      src={photoPath(photo, fallback)}
      srcSet={widths.map((w) => `${photoPath(photo, w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={top}
      height={Math.round((photo.height * top) / photo.width)}
      alt={decorative || photo.kind === "run" ? "" : photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      data-photo={photo.id}
      style={{ objectPosition: focalPosition(photo.focal) } as CSSProperties}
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
          {w.includes("-") ? <span className="cs-nobreak">{w}</span> : w}
        </span>
      ))}
    </>
  );
}

// A labelled run of tags. The separators stay as text, so the line still reads (and matches) as
// one sentence: "Potential themes: Leadership • Strategy • …".
export function Tags({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <p className="cs-tags">
      <span className="cs-tags__label">{label}:</span>{" "}
      {items.map((t, i) => (
        <span key={t} style={{ display: "contents" }}>
          {i > 0 && <span className="cs-tags__sep"> • </span>}
          <span className="cs-tags__item">{t}</span>
        </span>
      ))}
    </p>
  );
}
