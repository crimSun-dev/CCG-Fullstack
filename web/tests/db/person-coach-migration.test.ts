import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { people } from "../../prisma/seed";
import { prisma } from "./client";

const SQL = readFileSync(
  fileURLToPath(new URL("../../prisma/migrations/20261223000000_person_head_of_coach_and_erry_bio/migration.sql", import.meta.url)),
  "utf8",
);
const CK = { name: "CK Song" };
const ERRY = { name: "Erry Sunarli" };
const rows = () => prisma.person.findMany({ orderBy: { sortOrder: "asc" }, omit: { id: true } });
/** Both statements, one at a time: the driver runs a single statement per call. */
async function migrate() {
  for (const statement of SQL.replace(/^--.*$/gm, "").split(/;\s*$/m).filter((s) => s.trim())) await prisma.$executeRawUnsafe(statement);
}

describe("migration 20261223000000_person_head_of_coach_and_erry_bio", () => {
  it("brings a populated database to the seed's wording, changes nobody else, and a rerun changes nothing", async () => {
    await prisma.person.updateMany({ where: CK, data: { role: "CCG Founder" } });
    await prisma.person.updateMany({ where: ERRY, data: { bio: "" } });
    await migrate();
    expect(await rows()).toEqual(people);
    await migrate();
    expect(await rows()).toEqual(people);
  });

  it("never overwrites wording edited at /admin", async () => {
    await prisma.person.updateMany({ where: CK, data: { role: "Edited role" } });
    await prisma.person.updateMany({ where: ERRY, data: { bio: "Edited bio" } });
    await migrate();
    const after = await rows();
    expect(after.find((p) => p.name === CK.name)?.role).toBe("Edited role");
    expect(after.find((p) => p.name === ERRY.name)?.bio).toBe("Edited bio");
    for (const p of people.slice(0, 2)) await prisma.person.updateMany({ where: { name: p.name }, data: { role: p.role, bio: p.bio } });
  });
});
