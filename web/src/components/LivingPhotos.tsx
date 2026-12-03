import type { CSSProperties } from "react";
import { LivingField, type LivingItem } from "@/components/LivingField";
import { backdropOf, closeupCrop, closeupPath, closeupRatio, CLOSEUP_WIDTHS, FIELDS, type FieldName, type Spot } from "@/content/closeups";
import { assetUrl } from "@/lib/asset-url";

/** Fields beside a page title, in half the page's width; the rest span a whole section. */
const HALF: readonly FieldName[] = ["philosophy", "why", "programs", "leadership-advisory", "group-coaching", "premium-coaching", "locations", "contact"];

/**
 * Photographs of people from CCG's events around a section's words: see LivingField. This half runs on
 * the server, so the photo ledger never reaches the browser.
 *
 * The nearest [data-stage] is the section a photograph may take over; its [data-keep] elements are
 * the words the photographs stay clear of.
 */
export function LivingPhotos({ field, className }: { field: FieldName; className?: string }) {
  const half = HALF.includes(field);
  const { spots, label, rows } = FIELDS[field] as { spots: Spot[]; label: string; rows?: "always" | "narrow" };
  const items: LivingItem[] = spots.map(({ id, at, phone, row }) => {
    const back = backdropOf(id);
    return {
      id,
      style: { "--x": at[0], "--y": at[1], "--w": at[2], "--px": phone[0], "--py": phone[1], "--pw": phone[2], "--ratio": closeupRatio(id), ...(row ? { "--rx": row[0], "--yy": row[1] } : {}) } as CSSProperties,
      sizes: half ? `(min-width: 63rem) ${Math.round(at[2] * 0.48)}vw, ${phone[2]}vw` : `(min-width: 54rem) ${at[2]}vw, ${phone[2]}vw`,
      src: assetUrl(closeupPath(id, CLOSEUP_WIDTHS[0])),
      srcSet: CLOSEUP_WIDTHS.map((w) => `${assetUrl(closeupPath(id, w))} ${w}w`).join(", "),
      width: CLOSEUP_WIDTHS[1],
      height: Math.round(CLOSEUP_WIDTHS[1] / closeupRatio(id)),
      backdrop: back
        ? { id: back.id, focus: back.focus, ratio: back.ratio, crop: closeupCrop(id), src: assetUrl(back.paths[0].path), srcset: back.paths.map((p) => `${assetUrl(p.path)} ${p.width}w`).join(", ") }
        : null,
    };
  });
  return <LivingField items={items} label={label} className={[rows && `living--rows-${rows}`, className].filter(Boolean).join(" ")} />;
}
