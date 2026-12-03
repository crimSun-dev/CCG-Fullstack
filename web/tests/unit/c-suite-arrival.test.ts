import { describe, expect, it, vi } from "vitest";
import {
  ARRIVAL_FALLBACK,
  ARRIVAL_FRESH_MS,
  ARRIVAL_KEY,
  ARRIVAL_SCRIPT,
  GATE_GIVE_UP_MS,
  markArrival,
  marksArrival,
} from "@/lib/c-suite-arrival";

// c-suite-site: "Arriving from CCG's C-Suite button opens through the doors".

const plain = { defaultPrevented: false, button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

describe("the button's click rule", () => {
  it("marks a plain primary press", () => {
    expect(marksArrival(plain)).toBe(true);
  });

  it("leaves modified, middle, right and already-handled clicks unmarked", () => {
    expect(marksArrival({ ...plain, metaKey: true })).toBe(false);
    expect(marksArrival({ ...plain, ctrlKey: true })).toBe(false);
    expect(marksArrival({ ...plain, shiftKey: true })).toBe(false);
    expect(marksArrival({ ...plain, altKey: true })).toBe(false);
    expect(marksArrival({ ...plain, button: 1 })).toBe(false);
    expect(marksArrival({ ...plain, button: 2 })).toBe(false);
    expect(marksArrival({ ...plain, defaultPrevented: true })).toBe(false);
  });
});

describe("the mark", () => {
  it("holds the press time", () => {
    const setItem = vi.fn();
    markArrival({ setItem }, 1234);
    expect(setItem).toHaveBeenCalledWith(ARRIVAL_KEY, "1234");
  });

  it("is skipped quietly where storage refuses it, so the link still goes", () => {
    const refuse = {
      setItem: () => {
        throw new DOMException("QuotaExceededError");
      },
    };
    expect(() => markArrival(refuse)).not.toThrow();
    expect(() => markArrival(undefined)).not.toThrow();
  });
});

/** Runs the head script against a fake document, storage and clock. */
function runHead(stored: string | null, now: number, opts: { refuse?: boolean } = {}) {
  const store = new Map<string, string>();
  if (stored !== null) store.set(ARRIVAL_KEY, stored);
  const sessionStorage = {
    getItem: (k: string) => {
      if (opts.refuse) throw new DOMException("SecurityError");
      return store.get(k) ?? null;
    },
    removeItem: (k: string) => void store.delete(k),
  };
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  const timers: { fn: () => void; ms: number }[] = [];
  const window: Record<string, unknown> = {};
  const setTimeout = (fn: () => void, ms: number) => timers.push({ fn, ms });
  const DateNow = { now: () => now };
  new Function("sessionStorage", "document", "window", "setTimeout", "Date", ARRIVAL_SCRIPT)(
    sessionStorage,
    document,
    window,
    setTimeout,
    DateNow,
  );
  return { store, dataset: document.documentElement.dataset, timers, window };
}

describe("the head script", () => {
  it("shuts the gate for a fresh mark, removes it, and schedules the give-up", () => {
    const run = runHead("1000", 1000 + 400);
    expect(run.dataset.gate).toBe("shut");
    expect(run.store.has(ARRIVAL_KEY)).toBe(false);
    expect(run.timers).toHaveLength(1);
    expect(run.timers[0]?.ms).toBe(GATE_GIVE_UP_MS);
    expect(run.window[ARRIVAL_FALLBACK]).toBeDefined();
    run.timers[0]?.fn();
    expect(run.dataset.gate).toBe("idle");
  });

  it("leaves a gate the passage has already moved on alone when the give-up fires", () => {
    const run = runHead("1000", 1000);
    run.dataset.gate = "opening";
    run.timers[0]?.fn();
    expect(run.dataset.gate).toBe("opening");
  });

  it("ignores and removes a stale, future or broken mark", () => {
    for (const [stored, now] of [
      ["1000", 1000 + ARRIVAL_FRESH_MS],
      ["5000", 1000],
      ["soon", 1000],
      ["", 1000],
    ] as const) {
      const run = runHead(stored, now);
      expect(run.dataset.gate, stored).toBeUndefined();
      expect(run.store.has(ARRIVAL_KEY), stored).toBe(false);
      expect(run.timers, stored).toHaveLength(0);
    }
  });

  it("does nothing on a visit with no mark", () => {
    const run = runHead(null, 1000);
    expect(run.dataset.gate).toBeUndefined();
    expect(run.timers).toHaveLength(0);
  });

  it("never throws when storage is refused", () => {
    const run = runHead("1000", 1000, { refuse: true });
    expect(run.dataset.gate).toBeUndefined();
  });
});
