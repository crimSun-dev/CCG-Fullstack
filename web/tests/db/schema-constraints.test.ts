import { describe, expect, it } from "vitest";
import { prisma } from "./client";
import { FORMER } from "../former-names";

describe("CHECK constraints", () => {
  it("test_migration_rejects_internship_insert", async () => {
    await expect(
      prisma.program.create({ data: { code: "internship", title: "Internship", summary: "x" } }),
    ).rejects.toThrow(/program_code_public|check constraint/i);
    expect(await prisma.program.count({ where: { code: "internship" } })).toBe(0);
  });

  it("test_editor_cannot_insert_program (database half: a direct insert still fails)", async () => {
    for (const code of ["camp", "university", "kenity", "Group-Coaching"]) {
      await expect(prisma.program.create({ data: { code, title: code, summary: "x" } })).rejects.toThrow();
    }
    expect(await prisma.program.count()).toBe(3);
  });

  it("lead.interest rejects internship and camp", async () => {
    for (const interest of ["internship", "camp"]) {
      await expect(
        prisma.lead.create({ data: { name: "n", email: "a@b", interest, consentAt: new Date() } }),
      ).rejects.toThrow(/lead_interest|check constraint/i);
    }
  });

  describe("lead.channel (C-Suite)", () => {
    const lead = (channel: string, interest: string) =>
      prisma.lead.create({ data: { name: "n", email: "a@b", interest, channel, consentAt: new Date() } });

    it("rejects a C-Suite row with a CCG interest, and a CCG row with a C-Suite interest", async () => {
      await expect(lead("C_SUITE", "general")).rejects.toThrow(/lead_channel_interest|check constraint/i);
      await expect(lead("CCG", "c-suite-event")).rejects.toThrow(/lead_channel_interest|check constraint/i);
    });

    it("rejects a channel outside CCG and C_SUITE, and the former channel and interest values", async () => {
      await expect(lead("OTHER", "general")).rejects.toThrow(/lead_channel|check constraint/i);
      await expect(lead(FORMER.channel, FORMER.interests[0])).rejects.toThrow(/lead_channel|lead_interest|check constraint/i);
    });

    it("accepts a C-Suite row with a C-Suite interest, and defaults a row to CCG", async () => {
      const cSuite = await lead("C_SUITE", "c-suite-partnership");
      const plain = await prisma.lead.create({
        data: { name: "n", email: "a@b", interest: "general", consentAt: new Date() },
      });
      expect(cSuite.channel).toBe("C_SUITE");
      expect(plain.channel).toBe("CCG");
      await prisma.lead.deleteMany({ where: { id: { in: [cSuite.id, plain.id] } } });
    });

    it("keeps the enquiry and clears account_id when the account is deleted", async () => {
      const user = await prisma.adminUser.create({
        data: { email: "cs-delete@test.ccg", name: "Gone", passwordHash: "h", role: "MEMBER" },
      });
      const row = await prisma.lead.create({
        data: { name: "Gone", email: user.email, interest: "c-suite-event", channel: "C_SUITE", accountId: user.id, consentAt: new Date() },
      });
      await prisma.adminUser.delete({ where: { id: user.id } });
      expect((await prisma.lead.findUniqueOrThrow({ where: { id: row.id } })).accountId).toBeNull();
      await prisma.lead.delete({ where: { id: row.id } });
    });
  });

  it("office.kind, lead.email_status, and admin_user.role are closed sets", async () => {
    await expect(prisma.office.create({ data: { city: "Bali", kind: "POPUP" } })).rejects.toThrow();
    await expect(
      prisma.lead.create({
        data: { name: "n", email: "a@b", interest: "general", consentAt: new Date(), emailStatus: "MAYBE" },
      }),
    ).rejects.toThrow();
    await expect(
      // OWNER is a valid role since the owner_role migration; SUPERUSER never is.
      prisma.adminUser.create({ data: { email: "x@y", name: "x", passwordHash: "h", role: "SUPERUSER" } }),
    ).rejects.toThrow();
  });
});
