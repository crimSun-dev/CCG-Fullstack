import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { prisma } from "./client";

const SQL = readFileSync(
  fileURLToPath(new URL("../../prisma/migrations/20261203020000_person_erry_role/migration.sql", import.meta.url)),
  "utf8",
);
const name = "Erry Sunarli";
const role = async () => (await prisma.person.findFirstOrThrow({ where: { name } })).role;

describe("migration 20261203020000_person_erry_role", () => {
  it("fills an empty role, changes nobody else, and never overwrites an edited one", async () => {
    const others = () => prisma.person.findMany({ where: { name: { not: name } }, orderBy: { sortOrder: "asc" }, select: { name: true, role: true } });
    const before = await others();
    for (const empty of [null, ""]) {
      await prisma.person.updateMany({ where: { name }, data: { role: empty } });
      await prisma.$executeRawUnsafe(SQL);
      await prisma.$executeRawUnsafe(SQL);
      expect(await role()).toBe("GM Indonesia");
    }
    expect(await others()).toEqual(before);

    await prisma.person.updateMany({ where: { name }, data: { role: "Edited at /admin" } });
    await prisma.$executeRawUnsafe(SQL);
    expect(await role()).toBe("Edited at /admin");
    await prisma.person.updateMany({ where: { name }, data: { role: "GM Indonesia" } });
  });
});
