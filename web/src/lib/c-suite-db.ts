import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/c-suite-prisma/client";
import { env } from "./env";

// The C-Suite section's own database (prisma-c-suite/schema.prisma), never this site's. Same adapter rule
// as src/lib/db.ts: Neon's serverless driver on *.neon.tech, node-postgres anywhere else.
export type CSuitePrismaClient = PrismaClient;

export function createCSuiteClient(url: string): CSuitePrismaClient {
  const host = new URL(url).hostname;
  const adapter = host.endsWith(".neon.tech")
    ? new PrismaNeon({ connectionString: url })
    : new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

const globalForCSuite = globalThis as unknown as { cSuitePrisma?: CSuitePrismaClient };

// One client per process, or null when C_SUITE_DATABASE_URL is not set: the C-Suite pages still render
// and the membership application says it is not open yet.
export function cSuiteDb(): CSuitePrismaClient | null {
  const url = env().C_SUITE_DATABASE_URL;
  if (!url) return null;
  globalForCSuite.cSuitePrisma ??= createCSuiteClient(url);
  return globalForCSuite.cSuitePrisma;
}
