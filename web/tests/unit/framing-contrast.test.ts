import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { measuresOf, photoById, TEXT_OVER } from "@/content/photos";
import { contrastRatio, framing, INK, litLuminance, luminance, SCRIM, TARGET } from "@/lib/framing";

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

  it("depends on --dim: without it the brightest placement fails", () => {
    const brightest = Object.keys(TEXT_OVER).sort(
      (a, b) => measuresOf(photoById(b))!.p95Luma - measuresOf(photoById(a))!.p95Luma,
    )[0];
    const size = TEXT_OVER[brightest];
    expect(ratioFor(brightest, framing(photoById(brightest)).dim)).toBeGreaterThanOrEqual(TARGET[size]);
    expect(ratioFor(brightest, 1)).toBeLessThan(TARGET[size]);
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
    const dark = framing(photoById("p-erry")); // edgeLuma 0.03
    expect(bright.feather).toBeGreaterThan(dark.feather);
    expect(bright.dim).toBeLessThan(dark.dim);
  });
});
