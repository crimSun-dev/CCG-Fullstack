import { mkdirSync, readdirSync, writeFileSync } from "node:fs";

// Records which C-Suite migration this build expects (the newest folder in prisma-c-suite/migrations).
// src/lib/c-suite-availability.ts opens C-Suite applications only when the C-Suite database has applied it, so
// a schema this code wasn't built for is never queried. Runs before `next build` and with
// `db:generate`; the output is in src/generated/ (not committed).
const migrations = readdirSync("prisma-c-suite/migrations", { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();
const newest = migrations.at(-1);
if (!newest) {
  console.error("No C-Suite migrations found in prisma-c-suite/migrations");
  process.exit(1);
}
mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/c-suite-schema-version.ts",
  `// Written by scripts/c-suite-schema-version.mjs. Do not edit.\nexport const C_SUITE_EXPECTED_MIGRATION = ${JSON.stringify(newest)};\n`,
);
console.log(`C-Suite schema version: ${newest}`);
