import { mkdirSync, readdirSync, writeFileSync } from "node:fs";

// Records which GG8 migration this build expects (the newest folder in prisma-gg8/migrations).
// src/lib/gg8-availability.ts opens GG8 applications only when the GG8 database has applied it, so
// a schema this code wasn't built for is never queried. Runs before `next build` and with
// `db:generate`; the output is in src/generated/ (not committed).
const migrations = readdirSync("prisma-gg8/migrations", { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();
const newest = migrations.at(-1);
if (!newest) {
  console.error("No GG8 migrations found in prisma-gg8/migrations");
  process.exit(1);
}
mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/gg8-schema-version.ts",
  `// Written by scripts/gg8-schema-version.mjs. Do not edit.\nexport const GG8_EXPECTED_MIGRATION = ${JSON.stringify(newest)};\n`,
);
console.log(`GG8 schema version: ${newest}`);
