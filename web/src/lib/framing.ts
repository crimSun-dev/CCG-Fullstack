// The framing recipe's numbers, derived from each photo's measured light (design D4). Pure, so the
// contrast rule is tested without a browser (tests/unit/framing-contrast.test.ts).
//
//   --feather  how far each edge fades into the page ground, as a % of the frame; longer when the
//              edges are bright
//   --dim      a brightness multiplier, stronger for bright frames, and for a frame that carries
//              type, strong enough that the type meets WCAG AA over the frame's brightest part

import { measuresOf, TEXT_OVER, type Photo } from "@/content/photos";

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex: string): number {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** The navy scrim laid under type on a photo (the mark's own range), at this opacity where type sits. */
export const SCRIM = { from: "#04101f", to: "#0a2a52", alpha: 0.6 } as const;
/** Type over photographs is set in the page ink. */
export const INK = "#eef2f6";
export const TARGET = { body: 4.5, large: 3 } as const;

const DIM_FLOOR = 0.45;

/**
 * Luminance of a frame's brightest part (its p95) after --dim and the scrim. Conservative: brightness()
 * is taken as a linear multiplier, and the scrim's lighter end is used.
 */
export function litLuminance(p95: number, dim: number, scrim: { to: string; alpha: number } = SCRIM): number {
  return p95 * dim * (1 - scrim.alpha) + luminance(scrim.to) * scrim.alpha;
}

/** The highest --dim at which INK type still meets `target` over this frame. */
export function dimForType(p95: number, target: number, scrim: { to: string; alpha: number } = SCRIM): number {
  const maxLit = (luminance(INK) + 0.05) / target - 0.05;
  const maxPhoto = (maxLit - luminance(scrim.to) * scrim.alpha) / (1 - scrim.alpha);
  return Math.min(1, maxPhoto / p95);
}

/**
 * Luminance of a photograph's brightest part (its p95) under a veil of this colour and strength, as the
 * browser lays one over the other: in sRGB, channel by channel. For the photographs that open behind a
 * section's words (site.css, --veil), which carry no --dim.
 */
export function veiledLuminance(p95: number, veil: { r: number; g: number; b: number; alpha: number }): number {
  const grey = p95 <= 0.0031308 ? p95 * 12.92 : 1.055 * p95 ** (1 / 2.4) - 0.055;
  const [r, g, b] = [veil.r, veil.g, veil.b].map((c) => {
    const s = grey * (1 - veil.alpha) + (c / 255) * veil.alpha;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function framing(photo: Photo): { feather: number; dim: number } {
  const m = measuresOf(photo);
  const edge = m?.edgeLuma ?? 0.2;
  const peak = m?.p95Luma ?? 0.6;
  // Dark-edged frames fade over 14% of their size; bright-edged ones up to 30%.
  const feather = 14 + Math.round(Math.min(1, edge / 0.5) * 16);
  // A bright frame is brought down so its edge settles into the dark ground, and so a lit screen or a
  // sky inside it does not glow as a rectangle.
  let dim = 1 - Math.max(0, edge - 0.12) * 0.55 - Math.max(0, peak - 0.45) * 0.35;
  const text = TEXT_OVER[photo.id];
  // 2% under the exact limit, so rounding never lands on the wrong side of AA.
  if (text) dim = Math.min(dim, dimForType(peak, TARGET[text]) * 0.98);
  return { feather, dim: Math.max(DIM_FLOOR, Math.floor(dim * 1000) / 1000) };
}

export function framingVars(photo: Photo): Record<string, string> {
  const { feather, dim } = framing(photo);
  return { "--feather": `${feather}%`, "--dim": dim.toFixed(3) };
}
