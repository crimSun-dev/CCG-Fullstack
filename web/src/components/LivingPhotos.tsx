import type { CSSProperties } from "react";
import { LivingField, type LivingItem } from "@/components/LivingField";
import { backdropOf, closeupCrop, closeupPath, closeupRatio, closeupWidths, FIELDS, type FieldName, type Spot } from "@/content/closeups";
import { assetUrl } from "@/lib/asset-url";
import { behaviourOf, type Backdrop } from "@/lib/living-field";

/** Fields beside a page title, in half the page's width; the rest span a whole section. */
const HALF: readonly FieldName[] = ["philosophy", "programs", "leadership-advisory", "group-coaching", "premium-coaching", "locations", "contact"];

/** A phone's section is taller than it is wide, so a wide photograph is drawn about twice as wide as the screen. */
const openSizes = (ratio: number) => (ratio > 1 ? "(max-width: 863px) 200vw, 100vw" : "100vw");

/**
 * Photographs of people from CCG's events around a section's words: see LivingField. This half runs on
 * the server, so the photo ledger never reaches the browser.
 *
 * The nearest [data-stage] is the section a photograph may take over, and this must be its direct child;
 * the stage's [data-keep] elements are the words the photographs stay clear of.
 *
 * A single photograph is also drawn whole behind the section (.living__rest): the section's background
 * once it has opened, and from the first paint with reduced motion or without JavaScript. CSS alone
 * decides when it shows, so nothing flashes on load.
 */
export function LivingPhotos({ field, className }: { field: FieldName; className?: string }) {
  const half = HALF.includes(field);
  const { spots, label, rows } = FIELDS[field] as { spots: Spot[]; label: string; rows?: "narrow" };
  const items: LivingItem[] = spots.map(({ id, at, phone, tall, row }) => {
    const back = backdropOf(id);
    const widths = closeupWidths(id);
    const ratio = closeupRatio(id);
    const backdrop: Backdrop | null = back && {
      id: back.id,
      focus: back.focus,
      ratio: back.ratio,
      reach: back.reach,
      crop: closeupCrop(id),
      src: assetUrl(back.paths[0].path),
      srcset: back.paths.map((p) => `${assetUrl(p.path)} ${p.width}w`).join(", "),
      sizes: rows ? "100vw" : openSizes(back.ratio),
    };
    return {
      id,
      style: {
        "--x": at[0], "--y": at[1], "--w": at[2], "--px": phone[0], "--py": phone[1], "--pw": phone[2], "--ratio": ratio,
        ...(tall ? { "--tall": tall[0], "--ptall": tall[1] } : {}),
        ...(row ? { "--rx": row[0], "--yy": row[1] } : {}),
      } as CSSProperties,
      sizes: half ? `(min-width: 63rem) ${Math.round(at[2] * 0.48)}vw, ${phone[2]}vw` : `(min-width: 54rem) ${at[2]}vw, ${phone[2]}vw`,
      src: assetUrl(closeupPath(id, widths[0])),
      srcSet: widths.map((w) => `${assetUrl(closeupPath(id, w))} ${w}w`).join(", "),
      width: widths.at(-1)!,
      height: Math.round(widths.at(-1)! / ratio),
      backdrop,
    };
  });
  const single = behaviourOf(items.length) === "stays" ? items[0].backdrop : null;
  if (behaviourOf(items.length) === "stays" && !single) throw new Error(`The one photograph of "${field}" cannot open.`);
  return (
    <>
      {single && (
        <div className="living__rest" data-reach={single.reach} data-frame={single.id} role="img" aria-label={label}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-built WebP; no optimizer on either host */}
          <img src={single.src} srcSet={single.srcset} sizes={single.sizes} alt="" loading="lazy" decoding="sync" draggable={false} style={{ objectPosition: single.focus }} />
        </div>
      )}
      <LivingField items={items} label={label} className={[`living--${items.length}`, rows && `living--rows-${rows}`, className].filter(Boolean).join(" ")} />
    </>
  );
}
