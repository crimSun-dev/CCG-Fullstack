import { spawnSync } from "node:child_process";

// The GG8 section's own database gets its migrations here, as scripts/migrate.mjs does for this
// site's. GG8 never blocks the CCG build: without C_SUITE_DATABASE_URL, or when its database is down or
// a migration fails, the build goes on with a warning. src/lib/c-suite-availability.ts then keeps GG8
// applications closed ("not open right now") until the database has this build's migrations.
// The advisory lock is off for the same reason as migrate.mjs.
if (!process.env.C_SUITE_DATABASE_URL?.trim()) {
  console.log("No C_SUITE_DATABASE_URL: skipping the GG8 migrations");
  process.exit(0);
}

const result = spawnSync("prisma", ["migrate", "deploy", "--config", "prisma.c-suite.config.ts"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1" },
});

if (result.status !== 0) {
  const status = result.status ?? result.signal ?? result.error?.message ?? "unknown";
  console.warn(`GG8 TC database migration failed: ${status}; GG8 applications will show as not open`);
}
process.exit(0);
