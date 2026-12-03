import { describe, expect, it } from "vitest";
import { createTurns } from "@/lib/living-field";

// The order a field's photographs take their turns (owner, 3 Dec 2026: the order was predictable,
// and a field with three close-ups showed the same one again and again).

/** A seeded random source, so a failure can be replayed. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe("createTurns", () => {
  it("shows every photograph once before any comes round again", () => {
    const frames = ["a", "b", "c", "d", "e"];
    const turns = createTurns(frames, seeded(7));
    for (let round = 0; round < 20; round++) {
      const seen = Array.from({ length: frames.length }, () => turns.next());
      expect([...seen].sort(), `round ${round}`).toEqual(frames);
    }
  });

  it("never shows the same photograph twice running, across rounds too", () => {
    for (const n of [2, 3, 4, 6]) {
      const frames = Array.from({ length: n }, (_, i) => `f${i}`);
      for (let seed = 1; seed <= 50; seed++) {
        const turns = createTurns(frames, seeded(seed));
        let last: string | null = null;
        for (let i = 0; i < n * 12; i++) {
          const next = turns.next();
          expect(next, `n=${n} seed=${seed} turn ${i}`).not.toBe(last);
          last = next;
        }
      }
    }
  });

  it("varies the order from one round to the next and from one field to another", () => {
    const frames = ["a", "b", "c"];
    const rounds = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      const turns = createTurns(frames, seeded(seed));
      for (let round = 0; round < 4; round++) rounds.add([turns.next(), turns.next(), turns.next()].join(""));
    }
    // Six orders exist for three photographs; a real shuffle reaches most of them.
    expect(rounds.size).toBeGreaterThanOrEqual(5);
  });

  it("copes with one photograph and with none", () => {
    const one = createTurns(["only"]);
    expect([one.next(), one.next(), one.next()]).toEqual(["only", "only", "only"]);
    expect(createTurns([]).next()).toBeNull();
  });
});
