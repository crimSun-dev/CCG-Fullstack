import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DESKTOP_POINTER, TOUCH_DEVICE } from "@/lib/pointer";

// motion-stability, D-26: continuous motion is for a mouse with no touchscreen. A tablet with a keyboard
// cover and touchpad reports a fine main pointer, so a rule gated on "(hover: hover) and (pointer: fine)"
// alone gives it the desktop's workload. Emulators cannot show that device, so this holds it here.
const css = readFileSync(fileURLToPath(new URL("../../src/styles/site.css", import.meta.url)), "utf8");
const blocks = [...css.matchAll(/@media ([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => ({ query: m[1].trim(), body: m[2] }));

describe("pointer gates", () => {
  it("never runs continuous motion for a fine pointer without ruling out a touchscreen", () => {
    const loose = blocks.filter((b) => /\(pointer: fine\)/.test(b.query) && /infinite|will-change/.test(b.body) && !b.query.includes("(not (any-pointer: coarse))"));
    expect(loose.map((b) => b.query)).toEqual([]);
  });

  it("writes the two device queries exactly as pointer.ts does", () => {
    expect(blocks.some((b) => b.query === DESKTOP_POINTER)).toBe(true);
    expect(blocks.some((b) => b.query === TOUCH_DEVICE)).toBe(true);
  });

  it("holds the decoration still on any touchscreen", () => {
    const calm = blocks.filter((b) => b.query === TOUCH_DEVICE).map((b) => b.body).join(" ").replace(/\s+/g, " ");
    for (const rule of ["animation: none; will-change: auto", "backdrop-filter: none", ".site-head__comet { display: none", ".orbit__field { animation: none"]) {
      expect(calm, rule).toContain(rule);
    }
  });

  it("unblurs the bar after the bar's own rules, so it is not overridden", () => {
    const own = css.indexOf("backdrop-filter: blur(14px)");
    const calmBar = css.lastIndexOf("backdrop-filter: none; -webkit-backdrop-filter: none;");
    expect(own).toBeGreaterThan(0);
    expect(calmBar).toBeGreaterThan(own);
  });
});
