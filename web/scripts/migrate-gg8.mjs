import { spawnSync } from "node:child_process";

// The GG8 section's own database gets its migrations here, as scripts/migrate.mjs does for this
// site's. Without GG8_DATABASE_URL the build goes on: the GG8 pages render and the membership
// application says it is not open yet. The advisory lock is off for the same reason as migrate.mjs.
if (!process.env.GG8_DATABASE_URL?.trim()) {
  console.log("No GG8_DATABASE_URL: skipping the GG8 migrations");
  process.exit(0);
}

const result = spawnSync("prisma", ["migrate", "deploy", "--config", "prisma.gg8.config.ts"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1" },
});

process.exit(result.status ?? 1);
