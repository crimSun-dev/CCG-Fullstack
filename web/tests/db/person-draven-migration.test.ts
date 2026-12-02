import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { prisma } from "./client";

const SQL = readFileSync(
  fileURLToPath(new URL("../../prisma/migrations/20261203000000_person_draven_chen/migration.sql", import.meta.url)),
  "utf8",
);

describe("migration 20261203000000_person_draven_chen", () => {
  it("runs on a PostgreSQL with gen_random_uuid() built in (13 or later)", async () => {
    const [{ v }] = await prisma.$queryRawUnsafe<{ v: string }[]>("SELECT current_setting('server_version_num') AS v");
    expect(Number(v)).toBeGreaterThanOrEqual(130000);
  });

  it("adds Draven Chen once to a database holding the four earlier people, and a rerun changes nothing", async () => {
    // The state of a database populated before this change: the four earlier people only.
    await prisma.person.deleteMany({ where: { name: "Draven Chen" } });
    expect((await prisma.person.findMany({ orderBy: { sortOrder: "asc" } })).map((p) => p.name)).toEqual([
      "CK Song",
      "Erry Sunarli",
      "Sandi Benedicta",
      "JS OH",
    ]);

    await prisma.$executeRawUnsafe(SQL);
    await prisma.$executeRawUnsafe(SQL);

    const rows = await prisma.person.findMany({ where: { name: "Draven Chen" } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      sortOrder: 4,
      isFounder: false,
      bio: "",
      role: "Lead / Senior Developer · Software & Technology Engineer · Web Full Stack Engineer",
    });
    expect(await prisma.person.count()).toBe(5);
  });
});
