import type { CSSProperties } from "react";
import { assetUrl } from "@/lib/asset-url";
import { photoPath, publishedWidths, type Photo as PhotoEntry } from "@/content/photos";
import { framingVars } from "@/lib/framing";

type Props = {
  photo: PhotoEntry;
  /** The `sizes` attribute: how wide this image is drawn at each breakpoint. */
  sizes: string;
  /** The one frame per page that sits in the first viewport may load eagerly. */
  eager?: boolean;
  /** Members of a run: the run carries the description, so the image itself is silent. */
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * One published photograph as a plain <img>: pre-built WebP widths in srcset, the intrinsic size
 * declared so nothing shifts, lazy by default, and never drawn wider than its largest file.
 */
export function Photo({ photo, sizes, eager = false, decorative = false, className, style }: Props) {
  const widths = publishedWidths(photo);
  const top = widths[widths.length - 1];
  const height = Math.round((photo.height * top) / photo.width);
  const fallback = widths.find((w) => w >= 960) ?? top;
  const f = photo.focal;
  const alt = decorative || photo.kind === "run" ? "" : photo.alt;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-built WebP; no optimizer on either host
    <img
      className={className ? `photo ${className}` : "photo"}
      src={assetUrl(photoPath(photo, fallback))}
      srcSet={widths.map((w) => `${assetUrl(photoPath(photo, w))} ${w}w`).join(", ")}
      sizes={sizes}
      width={top}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      data-photo={photo.id}
      style={{
        // .photo turns these into max-width; a class tightens the size with --cap, never past the source.
        "--src-max": `${top}px`,
        objectPosition: `${((f.x + f.w / 2) * 100).toFixed(1)}% ${((f.y + f.h / 2) * 100).toFixed(1)}%`,
        ...framingVars(photo),
        ...style,
      } as CSSProperties}
    />
  );
}
