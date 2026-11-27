import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { gg8 } from "./gg8-client";

// The GG8 section's own database enforces the membership rules even if the code drifts.

const row = (over: Record<string, unknown> = {}) => ({
  accountId: randomUUID(),
  accountName: "Rina Wijaya",
  accountEmail: "rina@example.com",
  position: "CEO",
  company: "PT Contoh",
  phone: "+62 812 0000 0000",
  planCode: "gg8-monthly",
  priceIdr: 5_000_000,
  consentAt: new Date(),
  ...over,
});

beforeEach(async () => {
  await gg8.membershipApplication.deleteMany();
});

describe("membership_application CHECKs", () => {
  it("accepts a valid application", async () => {
    const saved = await gg8.membershipApplication.create({ data: row() });
    expect(saved).toMatchObject({ status: "SUBMITTED", emailStatus: "PENDING", priceIdr: 5_000_000 });
  });

  it("rejects a position outside CEO, OWNER and GM", async () => {
    await expect(gg8.membershipApplication.create({ data: row({ position: "MANAGER" }) })).rejects.toThrow(
      /membership_application_position|check constraint/i,
    );
  });

  it("pins the plan to its one price", async () => {
    await expect(gg8.membershipApplication.create({ data: row({ priceIdr: 1_000_000 }) })).rejects.toThrow(
      /membership_plan_price|check constraint/i,
    );
    await expect(gg8.membershipApplication.create({ data: row({ planCode: "gg8-yearly" }) })).rejects.toThrow(
      /membership_plan_price|check constraint/i,
    );
  });

  it("allows only the SUBMITTED status for now", async () => {
    await expect(gg8.membershipApplication.create({ data: row({ status: "ACTIVE" }) })).rejects.toThrow(
      /membership_application_status|check constraint/i,
    );
  });

  it("rejects an empty company or phone", async () => {
    await expect(gg8.membershipApplication.create({ data: row({ company: "" }) })).rejects.toThrow(/check constraint|membership_application_company/i);
    await expect(gg8.membershipApplication.create({ data: row({ phone: "" }) })).rejects.toThrow(/check constraint|membership_application_phone/i);
  });

  it("keeps one open application per account", async () => {
    const accountId = randomUUID();
    await gg8.membershipApplication.create({ data: row({ accountId }) });
    await expect(gg8.membershipApplication.create({ data: row({ accountId }) })).rejects.toMatchObject({ code: "P2002" });
    expect(await gg8.membershipApplication.count({ where: { accountId } })).toBe(1);
  });
});
