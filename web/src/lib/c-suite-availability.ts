import { C_SUITE_EXPECTED_MIGRATION } from "@/generated/c-suite-schema-version";
import { C_SUITE_NAMES } from "./c-suite-brand";
import { cSuiteDb, type CSuitePrismaClient } from "./c-suite-db";

// Whether the C-Suite section may read or write its own database right now. Only OPEN lets the
// membership and lifecycle services be built (src/lib/services.ts). Anything else shows as "not
// open right now" on C-Suite pages and 503 on C-Suite endpoints, and never touches the CCG site: CCG code
// does not import this module (tests/unit/c-suite-isolation.test.ts).
export type CSuiteAvailability = "OPEN" | "NOT_CONFIGURED" | "UNREACHABLE" | "SCHEMA_BEHIND";

export const C_SUITE_CHECK_TIMEOUT_MS = 3_000;
const OPEN_CACHE_MS = 60_000;
const FAILURE_CACHE_MS = 10_000;

// One uncached check: the newest finished migration must be at least the one this build expects.
export async function checkCSuiteAvailability(
  db: CSuitePrismaClient | null,
  expected: string = C_SUITE_EXPECTED_MIGRATION,
  timeoutMs: number = C_SUITE_CHECK_TIMEOUT_MS,
): Promise<CSuiteAvailability> {
  if (!db) return "NOT_CONFIGURED";
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const query = db.$queryRaw<{ migration_name: string }[]>`
      SELECT "migration_name" FROM "_prisma_migrations"
      WHERE "finished_at" IS NOT NULL AND "rolled_back_at" IS NULL
      ORDER BY "migration_name" DESC LIMIT 1`;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`C-Suite check timed out after ${timeoutMs}ms`)), timeoutMs);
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

const g = globalThis as unknown as { cSuiteAvailability?: { value: CSuiteAvailability; until: number } };

// Cached per process: OPEN for 60 seconds, anything else for 10, so a recovery shows quickly.
export async function cSuiteAvailability(now: number = Date.now()): Promise<CSuiteAvailability> {
  const cached = g.cSuiteAvailability;
  if (cached && cached.until > now) return cached.value;
  const value = await checkCSuiteAvailability(cSuiteDb());
  g.cSuiteAvailability = { value, until: now + (value === "OPEN" ? OPEN_CACHE_MS : FAILURE_CACHE_MS) };
  return value;
}

// Forget the cached answer: after a C-Suite query fails on a connection error, and in tests.
export function resetCSuiteAvailability(): void {
  g.cSuiteAvailability = undefined;
}

// A C-Suite query failed because the database went away after the check said OPEN. Handlers answer
// 503 (not 500) and forget the cached OPEN, so the next request checks again.
export function isCSuiteConnectionError(err: unknown): boolean {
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

// Why the C-Suite database can't be used right now, as staff are told.
export const C_SUITE_UNAVAILABLE: Record<Exclude<CSuiteAvailability, "OPEN">, string> = {
  NOT_CONFIGURED: `The ${C_SUITE_NAMES.short} database is unavailable: it is not set up on this server.`,
  UNREACHABLE: `The ${C_SUITE_NAMES.short} database is unavailable: it can't be reached right now.`,
  SCHEMA_BEHIND: `The ${C_SUITE_NAMES.short} database is unavailable: it is not yet migrated for this version of the site.`,
};
