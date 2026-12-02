import "dotenv/config";
import { defineConfig } from "prisma/config";

// The C-Suite section's own database. Used with `--config prisma.c-suite.config.ts` on generate and
// migrate deploy; the CCG site's database keeps prisma.config.ts. `prisma generate` runs without
// a database, so the URL is read lazily here. Neon's pooled host (`-pooler`) is PgBouncer, which
// Migrate's advisory lock cannot use, so migrations go to the direct host.
function migrationUrl(url: string): string {
  return url.replace("-pooler.", ".");
}

export default defineConfig({
  schema: "prisma-c-suite/schema.prisma",
  migrations: {
    path: "prisma-c-suite/migrations",
  },
  datasource: {
    url: migrationUrl(process.env.C_SUITE_DIRECT_URL ?? process.env.C_SUITE_DATABASE_URL ?? ""),
  },
});
