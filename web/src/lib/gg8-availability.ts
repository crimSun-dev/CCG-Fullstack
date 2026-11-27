import { GG8_EXPECTED_MIGRATION } from "@/generated/gg8-schema-version";
import { GG8_NAMES } from "./gg8-brand";
import { gg8Db, type Gg8PrismaClient } from "./gg8-db";

// Whether the GG8 section may read or write its own database right now. Only OPEN lets the
// membership and lifecycle services be built (src/lib/services.ts). Anything else shows as "not
// open right now" on GG8 pages and 503 on GG8 endpoints, and never touches the CCG site: CCG code
// does not import this module (tests/unit/gg8-isolation.test.ts).
export type Gg8Availability = "OPEN" | "NOT_CONFIGURED" | "UNREACHABLE" | "SCHEMA_BEHIND";

export const GG8_CHECK_TIMEOUT_MS = 3_000;
const OPEN_CACHE_MS = 60_000;
const FAILURE_CACHE_MS = 10_000;

// One uncached check: the newest finished migration must be at least the one this build expects.
export async function checkGg8Availability(
  db: Gg8PrismaClient | null,
  expected: string = GG8_EXPECTED_MIGRATION,
  timeoutMs: number = GG8_CHECK_TIMEOUT_MS,
): Promise<Gg8Availability> {
  if (!db) return "NOT_CONFIGURED";
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const query = db.$queryRaw<{ migration_name: string }[]>`
      SELECT "migration_name" FROM "_prisma_migrations"
      WHERE "finished_at" IS NOT NULL AND "rolled_back_at" IS NULL
      ORDER BY "migration_name" DESC LIMIT 1`;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`GG8 check timed out after ${timeoutMs}ms`)), timeoutMs);
    });
    const rows = await Promise.race([query, timeout]);
    const newest = rows[0]?.migration_name;
    return newest && newest >= expected ? "OPEN" : "SCHEMA_BEHIND";
  } catch (err) {
    // A missing _prisma_migrations table means nothing was ever migrated.
    if (/_prisma_migrations/.test(String((err as Error)?.message)) && /does not exist/.test(String((err as Error)?.message))) {
      return "SCHEMA_BEHIND";
    }
    return "UNREACHABLE";
  } finally {
    clearTimeout(timer);
  }
}

const g = globalThis as unknown as { gg8Availability?: { value: Gg8Availability; until: number } };

// Cached per process: OPEN for 60 seconds, anything else for 10, so a recovery shows quickly.
export async function gg8Availability(now: number = Date.now()): Promise<Gg8Availability> {
  const cached = g.gg8Availability;
  if (cached && cached.until > now) return cached.value;
  const value = await checkGg8Availability(gg8Db());
  g.gg8Availability = { value, until: now + (value === "OPEN" ? OPEN_CACHE_MS : FAILURE_CACHE_MS) };
  return value;
}

// Forget the cached answer: after a GG8 query fails on a connection error, and in tests.
export function resetGg8Availability(): void {
  g.gg8Availability = undefined;
}

// A GG8 query failed because the database went away after the check said OPEN. Handlers answer
// 503 (not 500) and forget the cached OPEN, so the next request checks again.
export function isGg8ConnectionError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  const message = String((err as Error)?.message ?? "");
  return (
    code === "P1001" ||
    code === "P1002" ||
    code === "P1008" ||
    code === "P1017" ||
    /ECONNREFUSED|ECONNRESET|ETIMEDOUT|Can't reach database|Connection terminated|connect ECONN/i.test(message)
  );
}

// Why the GG8 database can't be used right now, as staff are told.
export const GG8_UNAVAILABLE: Record<Exclude<Gg8Availability, "OPEN">, string> = {
  NOT_CONFIGURED: `The ${GG8_NAMES.short} database is unavailable: it is not set up on this server.`,
  UNREACHABLE: `The ${GG8_NAMES.short} database is unavailable: it can't be reached right now.`,
  SCHEMA_BEHIND: `The ${GG8_NAMES.short} database is unavailable: it is not yet migrated for this version of the site.`,
};
