import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { estimate, keyHash, RATE_LIMITS, retryAfterSeconds, waitMinutes, windowStart } from "@/lib/rate-limit";

const W = 10 * 60_000; // a 10-minute window

describe("sliding-window arithmetic", () => {
  it("puts a moment in the window that contains it", () => {
    expect(windowStart(0, W)).toBe(0);
    expect(windowStart(W - 1, W)).toBe(0);
    expect(windowStart(W, W)).toBe(W);
    expect(windowStart(2.5 * W, W)).toBe(2 * W);
  });

  it("weights the previous window by how much of it still overlaps", () => {
    expect(estimate(2, 4, W, W)).toBe(6); // window just started: all of the previous counts
    expect(estimate(2, 4, W + W / 2, W)).toBe(4); // halfway: half of it
    expect(estimate(2, 4, 2 * W - 1, W)).toBeCloseTo(2, 3); // nearly over: almost none
  });

  it("waits until the window's end when this window alone is at the limit", () => {
    expect(retryAfterSeconds(5, 0, W + 60_000, W, 5)).toBe(9 * 60);
    expect(retryAfterSeconds(6, 3, W + 60_000, W, 5)).toBe(9 * 60);
  });

  it("waits for the previous window to decay mid-window", () => {
    // 4 now + 4 earlier, max 5: allowed once 4 × (1 − t/W) < 1, i.e. t > 0.75 W.
    expect(retryAfterSeconds(4, 4, W + W / 2, W, 5)).toBe(Math.ceil((0.75 * W - 0.5 * W) / 1000));
  });

  it("never asks for less than one second", () => {
    expect(retryAfterSeconds(0, 10, 2 * W - 1, W, 5)).toBe(1);
    expect(waitMinutes(1)).toBe(1);
    expect(waitMinutes(61)).toBe(2);
  });
});

describe("keys", () => {
  it("hashes with the salt and bucket, never keeping the raw value, and normalizes emails", () => {
    const h = keyHash("salt", "login.email", "  Rina@Example.com ");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).toBe(keyHash("salt", "login.email", "rina@example.com"));
    expect(h).not.toBe(keyHash("other", "login.email", "rina@example.com"));
    expect(keyHash("salt", "login.ip", "203.0.113.9")).not.toBe(keyHash("salt", "lead.ip", "203.0.113.9"));
  });
});

describe("the bucket list", () => {
  it("matches the newest migration's bucket CHECK exactly", () => {
    const dir = new URL("../../prisma/migrations/", import.meta.url);
    const checks = readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort()
      .map((name) => readFileSync(new URL(`${name}/migration.sql`, dir), "utf8").match(/CHECK \("bucket" IN \(([\s\S]*?)\)\);/)?.[1])
      .filter((c): c is string => Boolean(c));
    const check = checks.at(-1) ?? "";
    const inSql = [...check.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
    expect(inSql).toEqual(Object.keys(RATE_LIMITS).sort());
  });

  it("holds the spec's limits", () => {
    expect(RATE_LIMITS["login.email"]).toEqual({ windowMs: 15 * 60_000, max: 5 });
    expect(RATE_LIMITS["login.ip"]).toEqual({ windowMs: 15 * 60_000, max: 20 });
    expect(RATE_LIMITS["register.ip"]).toEqual({ windowMs: 60 * 60_000, max: 5 });
    expect(RATE_LIMITS["reset.request.email"]).toEqual({ windowMs: 60 * 60_000, max: 3 });
    expect(RATE_LIMITS["google.start.ip"]).toEqual({ windowMs: 15 * 60_000, max: 30 });
  });
});
