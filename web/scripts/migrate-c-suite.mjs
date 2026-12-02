import { spawnSync } from "node:child_process";

// The C-Suite section's own database gets its migrations here, as scripts/migrate.mjs does for this
// site's. C-Suite never blocks the CCG build: without C_SUITE_DATABASE_URL, or when its database is down or
// a migration fails, the build goes on with a warning. src/lib/c-suite-availability.ts then keeps C-Suite
// applications closed ("not open right now") until the database has this build's migrations.
// The advisory lock is off for the same reason as migrate.mjs.
//
// The section's variables were renamed with the section (design D4). The code reads only the new
// names; a host that still has only the former ones gets this one warning, naming what to set.
const FORMER_VARIABLES = ["GG8_DATABASE_URL", "GG8_DIRECT_URL"];
if (!process.env.C_SUITE_DATABASE_URL?.trim()) {
  const former = FORMER_VARIABLES.filter((name) => process.env[name]?.trim());
  if (former.length) {
    console.warn(
      `Found ${former.join(" and ")} but no C_SUITE_DATABASE_URL: set C_SUITE_DATABASE_URL (and C_SUITE_DIRECT_URL) to the same values. Until then the C-Suite section says applications are not open right now.`,
    );
  }
  console.log("No C_SUITE_DATABASE_URL: skipping the C-Suite migrations");
  process.exit(0);
}

const result = spawnSync("prisma", ["migrate", "deploy", "--config", "prisma.c-suite.config.ts"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1" },
});

if (result.status !== 0) {
  const status = result.status ?? result.signal ?? result.error?.message ?? "unknown";
  console.warn(`C-Suite database migration failed: ${status}; C-Suite applications will show as not open`);
}
process.exit(0);
