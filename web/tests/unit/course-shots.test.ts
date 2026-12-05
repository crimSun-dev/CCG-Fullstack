import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FLIGHT, mayArm, OPENING, RISE, riseFor, strikes, WORDS_FIRST } from "@/lib/course-shots";

// The golf shot's rules that need no browser; its scenarios are in tests/e2e/course-shots.spec.ts.
const CSS = readFileSync(fileURLToPath(new URL("../../src/styles/c-suite.css", import.meta.url)), "utf8");

describe("the shot", () => {
  it("covers only a photograph wholly below the screen, never one in view or passed", () => {
    expect(mayArm({ top: 900 }, 900)).toBe(true);
    expect(mayArm({ top: 899 }, 900)).toBe(false);
    expect(mayArm({ top: 10 }, 900)).toBe(false);
    expect(mayArm({ top: -2000 }, 900)).toBe(false);
  });

  it("strikes the next ball of a row as the last one lands", () => {
    expect(strikes(1)).toEqual([0]);
    expect(strikes(3)).toEqual([0, FLIGHT, 2 * FLIGHT]);
  });

  it("keeps the script's clock and the stylesheet's the same", () => {
    expect(CSS).toContain(`--flight: ${FLIGHT}ms;`);
    expect(CSS).toContain(`--opening: ${OPENING}ms;`);
  });

  it("flies the ball on the drawn curve: the two easings are exact quadratics meeting at its top", () => {
    const up = CSS.slice(CSS.indexOf("@keyframes cs-shot-up"), CSS.indexOf("@keyframes cs-shot-up") + 420);
    expect(up).toContain("cubic-bezier(0.3333, 0.6667, 0.6667, 1)");
    expect(up).toContain("cubic-bezier(0.3333, 0, 0.6667, 0.3333)");
    // The curve M0 100 Q50 -72 100 100 is highest, at 14 of 100, half-way: 86% of the box above the ground.
    const top = 0.25 * 100 + 0.5 * -72 + 0.25 * 100;
    expect(up).toContain(`translateY(-${100 - top}%)`);
  });

  it("draws no line by stroke-dashoffset, which repaints every frame and which the motion lint misses", () => {
    const shot = CSS.slice(CSS.indexOf("-- the shot"), CSS.indexOf("/* acts: a tall section"));
    expect(shot.length).toBeGreaterThan(1000);
    expect(shot).not.toContain("stroke-dash");
    expect(shot).not.toContain("will-change");
  });

  it("keeps a backdrop's peak on screen: below the header and the section's top, with room to spare", () => {
    // landing 500 px down, header bottom at 96: the peak (86% of the rise) ends at least 24 px below it
    const r = riseFor(500, 96);
    expect(500 - r * 0.86).toBeGreaterThanOrEqual(96 + 24 - 1);
    expect(r).toBeLessThanOrEqual(RISE.max);
    // no room: the shortest arc that still reads as a shot
    expect(riseFor(130, 96)).toBe(RISE.min);
    expect(riseFor(2000, 96)).toBe(RISE.max);
  });

  it("lets a backdrop's words arrive before its ball is struck", () => {
    expect(WORDS_FIRST).toBeGreaterThanOrEqual(400);
  });
});
