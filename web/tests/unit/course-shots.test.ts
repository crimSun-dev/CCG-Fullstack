import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FLIGHT, mayArm, OPENING, strikes } from "@/lib/course-shots";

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
});
