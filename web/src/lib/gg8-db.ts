import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/gg8-prisma/client";
import { env } from "./env";

// The GG8 section's own database (prisma-gg8/schema.prisma), never this site's. Same adapter rule
// as src/lib/db.ts: Neon's serverless driver on *.neon.tech, node-postgres anywhere else.
export type Gg8PrismaClient = PrismaClient;

export function createGg8Client(url: string): Gg8PrismaClient {
  const host = new URL(url).hostname;
  const adapter = host.endsWith(".neon.tech")
    ? new PrismaNeon({ connectionString: url })
    : new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

const globalForGg8 = globalThis as unknown as { gg8Prisma?: Gg8PrismaClient };

// One client per process, or null when GG8_DATABASE_URL is not set: the GG8 pages still render
// and the membership application says it is not open yet.
export function gg8Db(): Gg8PrismaClient | null {
  const url = env().GG8_DATABASE_URL;
  if (!url) return null;
  globalForGg8.gg8Prisma ??= createGg8Client(url);
  return globalForGg8.gg8Prisma;
}
