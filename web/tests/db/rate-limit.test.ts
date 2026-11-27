import { beforeEach, describe, expect, it } from "vitest";
import { createRateLimiter, LONGEST_WINDOW_MS } from "@/lib/rate-limit";
import { prisma } from "./client";

const SALT = "test-salt-long-enough-for-env";
const W = 10 * 60_000;
// A fixed clock a little into a window, so tests don't straddle a boundary.
const T0 = Math.floor(Date.UTC(2026, 10, 27, 10, 0) / W) * W + 1_000;

function limiter(at: () => number = () => T0) {
  return createRateLimiter({ prisma, salt: SALT, now: at, random: () => 1 });
}

beforeEach(async () => {
  await prisma.rateLimitCounter.deleteMany();
});

describe("rate limiter (CCG database)", () => {
  it("counts concurrent hits atomically", async () => {
    const rl = limiter();
    await Promise.all(Array.from({ length: 20 }, () => rl.hit("login.ip", "203.0.113.20")));
    const rows = await prisma.rateLimitCounter.findMany({ where: { bucket: "login.ip" } });
    expect(rows).toHaveLength(1);
    expect(rows[0]!.count).toBe(20);
  });

  it("refuses the sixth hit of a max-5 bucket, and peek agrees", async () => {
    const rl = limiter();
    for (let i = 0; i < 5; i += 1) expect((await rl.hit("lead.ip", "203.0.113.21")).allowed).toBe(true);
    expect(await rl.peek("lead.ip", "203.0.113.21")).toMatchObject({ allowed: false });
    const sixth = await rl.hit("lead.ip", "203.0.113.21");
    expect(sixth.allowed).toBe(false);
    expect(sixth.retryAfterSeconds).toBeGreaterThan(0);
    // Another key is unaffected.
    expect((await rl.hit("lead.ip", "203.0.113.22")).allowed).toBe(true);
  });

  it("accepts again once the window has passed", async () => {
    let at = T0;
    const rl = limiter(() => at);
    for (let i = 0; i < 6; i += 1) await rl.hit("lead.ip", "203.0.113.23");
    expect((await rl.peek("lead.ip", "203.0.113.23")).allowed).toBe(false);
    at = T0 + 2 * W;
    expect((await rl.peek("lead.ip", "203.0.113.23")).allowed).toBe(true);
  });

  it("clear resets a key", async () => {
    const rl = limiter();
    for (let i = 0; i < 5; i += 1) await rl.hit("login.email", "rina@example.com");
    expect((await rl.peek("login.email", "RINA@example.com")).allowed).toBe(false);
    await rl.clear("login.email", "rina@example.com");
    expect((await rl.peek("login.email", "rina@example.com")).allowed).toBe(true);
  });

  it("stores no raw address or email in any column", async () => {
    const rl = limiter();
    await rl.hit("login.ip", "203.0.113.24");
    await rl.hit("login.email", "secret.person@example.com");
    await rl.hit("lead.ip", "2001:db8::24");
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`SELECT * FROM "rate_limit_counter"`;
    const text = JSON.stringify(rows);
    for (const raw of ["203.0.113.24", "secret.person", "example.com", "2001:db8"]) expect(text).not.toContain(raw);
  });

  it("prunes counts older than twice the longest window", async () => {
    let at = T0;
    const rl = limiter(() => at);
    await rl.hit("register.ip", "203.0.113.25");
    at = T0 + 2 * LONGEST_WINDOW_MS + LONGEST_WINDOW_MS;
    await rl.hit("register.ip", "203.0.113.26");
    expect(await rl.prune()).toBe(1);
    expect(await prisma.rateLimitCounter.count()).toBe(1);
  });

  it("prunes on about 2% of hits without being asked", async () => {
    let at = T0;
    const rl = createRateLimiter({ prisma, salt: SALT, now: () => at, random: () => 0 });
    await rl.hit("register.ip", "203.0.113.27");
    at = T0 + 3 * LONGEST_WINDOW_MS;
    await rl.hit("register.ip", "203.0.113.28");
    expect(await prisma.rateLimitCounter.count()).toBe(1);
  });
});
