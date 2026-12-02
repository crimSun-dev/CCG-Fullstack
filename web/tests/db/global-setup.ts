import { execSync } from "node:child_process";
import { testDatabaseUrl, testCSuiteDatabaseUrl } from "./test-database";

// Apply pending migrations and reseed before any DB test runs. `migrate deploy` never drops
// data; for a from-scratch check of the Phase 1 deliverable, run `pnpm db:reset` yourself.
// The C-Suite section's own test database gets its own migrations.
export default function setup() {
  const url = testDatabaseUrl();
  const cSuite = testCSuiteDatabaseUrl();
  const env = { ...process.env, DATABASE_URL: url };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx prisma db seed", { stdio: "inherit", env });
  execSync("node scripts/c-suite-schema-version.mjs", { stdio: "inherit" });
  execSync("npx prisma migrate deploy --config prisma.c-suite.config.ts", {
    stdio: "inherit",
    env: { ...process.env, C_SUITE_DATABASE_URL: cSuite, C_SUITE_DIRECT_URL: cSuite },
  });
}
