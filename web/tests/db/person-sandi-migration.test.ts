import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { people } from "../../prisma/seed";
import { prisma } from "./client";

const SQL = readFileSync(
  fileURLToPath(new URL("../../prisma/migrations/20261223010000_person_sandi_bio/migration.sql", import.meta.url)),
  "utf8",
);
const where = { name: "Sandi Benedicta" };
const rows = () => prisma.person.findMany({ orderBy: { sortOrder: "asc" }, omit: { id: true } });

describe("migration 20261223010000_person_sandi_bio", () => {
  it("fills an empty description with the seed's, changes nobody else, and a rerun changes nothing", async () => {
    await prisma.person.updateMany({ where, data: { bio: "" } });
    await prisma.$executeRawUnsafe(SQL);
    expect(await rows()).toEqual(people);
    await prisma.$executeRawUnsafe(SQL);
    expect(await rows()).toEqual(people);
  });

  it("never overwrites a description edited at /admin", async () => {
    await prisma.person.updateMany({ where, data: { bio: "Edited bio" } });
    await prisma.$executeRawUnsafe(SQL);
    expect((await prisma.person.findFirstOrThrow({ where })).bio).toBe("Edited bio");
    await prisma.person.updateMany({ where, data: { bio: people[2].bio } });
  });
});
