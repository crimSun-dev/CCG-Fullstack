import { createHash } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";

// One limiter for every public and account write. Counts live in the CCG database
// (rate_limit_counter), keyed by a salted one-way hash, one row per bucket, key and window. The
// decision uses an approximated sliding window: this window's count plus the previous window's,
// weighted by how much of it still overlaps the last `windowMs`. That smooths the double burst a
// fixed window allows at its edge. Errors propagate: every limited flow already needs CCG, and
// failing open would hide an outage.

const MINUTE = 60_000;

// The spec's table (request-rate-limits). The migration's bucket CHECK lists the same keys.
export const RATE_LIMITS = {
  "login.email": { windowMs: 15 * MINUTE, max: 5 }, // failed password sign-ins per email
  "login.ip": { windowMs: 15 * MINUTE, max: 20 }, // failed password sign-ins per client address
  "register.ip": { windowMs: 60 * MINUTE, max: 5 },
  "reset.request.ip": { windowMs: 15 * MINUTE, max: 5 },
  "reset.request.email": { windowMs: 60 * MINUTE, max: 3 },
  "reset.verify.ip": { windowMs: 15 * MINUTE, max: 10 }, // failed reset-code entries
  "email-change.account": { windowMs: 60 * MINUTE, max: 5 },
  "google.start.ip": { windowMs: 15 * MINUTE, max: 30 },
  "lead.ip": { windowMs: 10 * MINUTE, max: 5 },
  "c-suite.apply.account": { windowMs: 10 * MINUTE, max: 5 },
  "c-suite.withdraw.account": { windowMs: 10 * MINUTE, max: 5 },
} as const satisfies Record<string, { windowMs: number; max: number }>;

export type Bucket = keyof typeof RATE_LIMITS;

export const LONGEST_WINDOW_MS = Math.max(...Object.values(RATE_LIMITS).map((l) => l.windowMs));

export type LimitDecision = { allowed: boolean; retryAfterSeconds: number };

export interface RateLimiter {
  // Read-only: would one more attempt be allowed?
  peek(bucket: Bucket, value: string): Promise<LimitDecision>;
  // Counts one attempt, then says whether it was within the limit.
  hit(bucket: Bucket, value: string): Promise<LimitDecision>;
  // Forgets this key's counts (a successful sign-in clears its failures).
  clear(bucket: Bucket, value: string): Promise<void>;
  // Deletes counts older than twice the longest window, at most `limit` rows. Returns how many.
  prune(limit?: number): Promise<number>;
}

// Emails are compared case- and space-insensitively, like sign-in does.
function normalized(bucket: Bucket, value: string): string {
  return bucket.endsWith(".email") ? value.trim().toLowerCase() : value;
}

export function keyHash(salt: string, bucket: Bucket, value: string): string {
  return createHash("sha256").update(`${salt}:${bucket}:${normalized(bucket, value)}`).digest("hex");
}

export function windowStart(now: number, windowMs: number): number {
  return Math.floor(now / windowMs) * windowMs;
}

// The sliding estimate: the current window's count plus the previous window's, weighted by how
// much of the previous window still lies within the last `windowMs`.
export function estimate(current: number, previous: number, now: number, windowMs: number): number {
  const elapsed = now - windowStart(now, windowMs);
  return current + previous * (1 - elapsed / windowMs);
}

// Seconds until one more attempt would be allowed (the estimate below `max`). When this window
// alone is at the limit, that is the time to its end; otherwise the previous window's weight has
// to decay far enough. Always at least 1.
export function retryAfterSeconds(current: number, previous: number, now: number, windowMs: number, max: number): number {
  const start = windowStart(now, windowMs);
  const elapsed = now - start;
  let waitMs: number;
  if (current >= max || previous <= 0) {
    waitMs = start + windowMs - now;
  } else {
    // current + previous × (1 − t / windowMs) < max  ⇔  t > windowMs × (1 − (max − current) / previous)
    waitMs = windowMs * (1 - (max - current) / previous) - elapsed;
  }
  return Math.max(1, Math.ceil(waitMs / 1000));
}

// Window boundaries go to Postgres as ISO strings cast to timestamp(3), so they match the stored
// UTC values whatever the server's time zone.
const iso = (ms: number) => new Date(ms).toISOString();

export function createRateLimiter(deps: {
  prisma: PrismaClient;
  salt: string;
  now?: () => number;
  random?: () => number;
  pruneChance?: number;
}): RateLimiter {
  const { prisma, salt } = deps;
  const now = deps.now ?? Date.now;
  const random = deps.random ?? Math.random;
  const pruneChance = deps.pruneChance ?? 0.02;

  async function counts(bucket: Bucket, hash: string, at: number) {
    const { windowMs } = RATE_LIMITS[bucket];
    const cur = windowStart(at, windowMs);
    const rows = await prisma.$queryRaw<{ current: boolean; count: number }[]>`
      SELECT ("window_start" = CAST(${iso(cur)} AS timestamp(3))) AS "current", "count"
      FROM "rate_limit_counter"
      WHERE "bucket" = ${bucket} AND "key_hash" = ${hash}
        AND "window_start" IN (CAST(${iso(cur)} AS timestamp(3)), CAST(${iso(cur - windowMs)} AS timestamp(3)))`;
    return {
      current: Number(rows.find((r) => r.current)?.count ?? 0),
      previous: Number(rows.find((r) => !r.current)?.count ?? 0),
    };
  }

  function decide(bucket: Bucket, current: number, previous: number, at: number, inclusive: boolean): LimitDecision {
    const { windowMs, max } = RATE_LIMITS[bucket];
    const est = estimate(current, previous, at, windowMs);
    // peek asks "may one more happen?" (estimate below max); hit asks "was this one within it?".
    const allowed = inclusive ? est <= max : est < max;
    return { allowed, retryAfterSeconds: allowed ? 0 : retryAfterSeconds(current, previous, at, windowMs, max) };
  }

  const limiter: RateLimiter = {
    async peek(bucket, value) {
      const at = now();
      const { current, previous } = await counts(bucket, keyHash(salt, bucket, value), at);
      return decide(bucket, current, previous, at, false);
    },

    async hit(bucket, value) {
      const at = now();
      const hash = keyHash(salt, bucket, value);
      const { windowMs } = RATE_LIMITS[bucket];
      const cur = windowStart(at, windowMs);
      // Atomic: concurrent hits on one key each get their own post-increment count.
      const rows = await prisma.$queryRaw<{ count: number }[]>`
        INSERT INTO "rate_limit_counter" ("bucket", "key_hash", "window_start", "count")
        VALUES (${bucket}, ${hash}, CAST(${iso(cur)} AS timestamp(3)), 1)
        ON CONFLICT ("bucket", "key_hash", "window_start")
        DO UPDATE SET "count" = "rate_limit_counter"."count" + 1
        RETURNING "count"`;
      const current = Number(rows[0]?.count ?? 1);
      const { previous } = await counts(bucket, hash, at);
      if (random() < pruneChance) await limiter.prune();
      return decide(bucket, current, previous, at, true);
    },

    async clear(bucket, value) {
      await prisma.$executeRaw`
        DELETE FROM "rate_limit_counter" WHERE "bucket" = ${bucket} AND "key_hash" = ${keyHash(salt, bucket, value)}`;
    },

    async prune(limit = 500) {
      const cutoff = iso(now() - 2 * LONGEST_WINDOW_MS);
      return prisma.$executeRaw`
        DELETE FROM "rate_limit_counter" WHERE ctid IN (
          SELECT ctid FROM "rate_limit_counter" WHERE "window_start" < CAST(${cutoff} AS timestamp(3)) LIMIT ${limit}
        )`;
    },
  };
  return limiter;
}

// "N minutes" for a too-many-attempts message, from a Retry-After in seconds.
export function waitMinutes(retryAfterSeconds: number): number {
  return Math.max(1, Math.ceil(retryAfterSeconds / 60));
}
