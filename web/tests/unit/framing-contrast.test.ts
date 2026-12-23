import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { measuresOf, photoById, TEXT_OVER } from "@/content/photos";
import { backdropOf, FIELDS, type FieldName } from "@/content/closeups";
import { contrastRatio, dimForType, framing, INK, litLuminance, luminance, SCRIM, TARGET, veiledLuminance } from "@/lib/framing";

// ccg-public-site: text over a photograph meets WCAG AA (4.5:1 body, 3:1 large) against the
// photograph's brightest part after the page's darkening (--dim) and the navy scrim.

function ratioFor(id: string, dim: number): number {
  const m = measuresOf(photoById(id));
  if (!m) throw new Error(`no measurements for ${id}`);
  return contrastRatio(luminance(INK), litLuminance(m.p95Luma, dim));
}

describe("type over photographs", () => {
  it("has at least one placement to check", () => {
    expect(Object.keys(TEXT_OVER).length).toBeGreaterThan(0);
  });

  for (const [id, size] of Object.entries(TEXT_OVER)) {
    it(`${id}: ${size} type meets ${TARGET[size]}:1 after --dim and the scrim`, () => {
      const { dim } = framing(photoById(id));
      expect(ratioFor(id, dim)).toBeGreaterThanOrEqual(TARGET[size]);
    });
  }

  it("depends on --dim: without it a photograph as bright as a white wall fails", () => {
    const wall = 0.95;
    const ratio = (dim: number) => contrastRatio(luminance(INK), litLuminance(wall, dim));
    expect(ratio(1)).toBeLessThan(TARGET.large);
    expect(ratio(dimForType(wall, TARGET.large))).toBeGreaterThanOrEqual(TARGET.large - 0.001);
  });

  it("checks the scrim the stylesheet actually paints", () => {
    const css = readFileSync(fileURLToPath(new URL("../../src/styles/site.css", import.meta.url)), "utf8");
    const block = css.slice(css.indexOf(".frame-scrim__veil {"), css.indexOf("}", css.indexOf(".frame-scrim__veil {")));
    const pct = `${Math.round(SCRIM.alpha * 100)}%`;
    expect(block).toContain(`color-mix(in oklab, ${SCRIM.from} ${pct}, transparent)`);
    expect(block).toContain(`color-mix(in oklab, ${SCRIM.to} ${pct}, transparent)`);
  });

  it("darkens bright-edged frames more and fades them longer than dark-edged ones", () => {
    const bright = framing(photoById("p-oh")); // edgeLuma 0.52
    const dark = framing(photoById("p-ck-song")); // edgeLuma 0.03
    expect(bright.feather).toBeGreaterThan(dark.feather);
    expect(bright.dim).toBeLessThan(dark.dim);
  });
});

// Photographs that open behind a section's words may stay there (ccg-public-site: "Words over a
// photograph that stays are readable"), so every one is checked where its section's words end, the
// thinnest part of the veil they stand on. The veils are read from the stylesheet itself.
describe("words over an opened photograph", () => {
  const css = readFileSync(fileURLToPath(new URL("../../src/styles/site.css", import.meta.url)), "utf8");
  type Stop = { r: number; g: number; b: number; alpha: number; at: number };
  /** The nth --veil declared in a rule that starts with this selector. */
  function veil(selector: string, nth = 0): Stop[] {
    const rules = css.split(`${selector} {`).slice(1).map((r) => r.slice(0, r.indexOf("}"))).filter((r) => r.includes("--veil:"));
    const value = /--veil: ([^;]+);/.exec(rules[nth] ?? "")?.[1];
    if (!value) throw new Error(`no veil in ${selector}`);
    const stops = [...value.matchAll(/rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)(?: ([\d.]+)%)?/g)].map((m) => ({ r: +m[1], g: +m[2], b: +m[3], alpha: +m[4], at: m[5] ? +m[5] : NaN }));
    stops.forEach((s, i) => { if (Number.isNaN(s.at)) s.at = i === 0 ? 0 : 100; });
    return stops;
  }
  function at(stops: Stop[], x: number): Stop {
    const i = stops.findIndex((s) => s.at >= x);
    if (i <= 0) return stops[i === 0 ? 0 : stops.length - 1];
    const [a, b] = [stops[i - 1], stops[i]];
    return { ...a, alpha: a.alpha + ((b.alpha - a.alpha) * (x - a.at)) / (b.at - a.at), at: x };
  }
  const fields = (names: FieldName[]) => names.flatMap((n) => FIELDS[n].spots.map((s) => [n, backdropOf(s.id)!] as const));
  const HEADS: FieldName[] = ["philosophy", "programs", "leadership-advisory", "group-coaching", "premium-coaching", "locations", "contact"];
  const SECTIONS: FieldName[] = ["philosophy-mission", "philosophy-purpose", "philosophy-values", "philosophy-benefits", "why-research"];

  // [where, the veil, how far across (or down) it the words reach in %, the photographs, the text's size,
  // and how much of the photograph the layer's fading edge has let through by there]
  const PLACES: [string, Stop[], number, FieldName[], keyof typeof TARGET, number?][] = [
    ["a page's title, wide", veil(".page-head"), 50, HEADS, "body"],
    // The layer starts 6rem above the close-ups and is at full strength 32% down (site.css, one column).
    ["a page's title, on a phone", veil(".page-head", 1), 21, HEADS, "body", 21 / 32],
    ["a section's words, wide", veil(".living-section.living-section"), 50, SECTIONS, "body"],
    ["a section's words, on a phone, with two photographs", veil(".living-section.living-section", 1), 100, SECTIONS.filter((n) => FIELDS[n].spots.length === 2), "body"],
    // The words start 0.75rem under the band: about 72% down the layer, which fades out from 62%.
    ["a section's words, on a phone, with one", veil('.living-section.living-section[data-photos="1"]'), 72, SECTIONS.filter((n) => FIELDS[n].spots.length === 1), "body", 1 - (72 - 62) / 38],
    // On a phone Home's photograph keeps to the band below the line, so no words stand over it there
    // (single-photo.spec.ts checks the boxes).
    ["Home's vision line, wide", veil(".vision[data-stage]"), 90, ["vision"], "large"],
  ];
  for (const [where, stops, x, names, size, through = 1] of PLACES) {
    it(`${where}: every photograph leaves ${TARGET[size]}:1`, () => {
      for (const [name, back] of fields(names)) {
        const v = at(stops, x);
        const ratio = contrastRatio(1, veiledLuminance(measuresOf(photoById(back.id))!.p95Luma, { ...v, alpha: 1 - (1 - v.alpha) * through }));
        expect(ratio, `${name} ${back.id}`).toBeGreaterThanOrEqual(TARGET[size]);
      }
    });
  }
});
