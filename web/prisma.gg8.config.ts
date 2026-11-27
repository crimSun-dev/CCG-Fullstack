import "dotenv/config";
import { defineConfig } from "prisma/config";

// The GG8 section's own database. Used with `--config prisma.gg8.config.ts` on generate and
// migrate deploy; the CCG site's database keeps prisma.config.ts. `prisma generate` runs without
// a database, so the URL is read lazily here. Neon's pooled host (`-pooler`) is PgBouncer, which
// Migrate's advisory lock cannot use, so migrations go to the direct host.
function migrationUrl(url: string): string {
  return url.replace("-pooler.", ".");
}

export default defineConfig({
  schema: "prisma-gg8/schema.prisma",
  migrations: {
    path: "prisma-gg8/migrations",
  },
  datasource: {
    url: migrationUrl(process.env.GG8_DIRECT_URL ?? process.env.GG8_DATABASE_URL ?? ""),
  },
});
