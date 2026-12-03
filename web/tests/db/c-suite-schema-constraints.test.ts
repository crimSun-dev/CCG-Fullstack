import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { cSuite, resetCSuiteData } from "./c-suite-client";

// The C-Suite section's own database enforces the membership rules even if the code drifts. It
// stores no price, plan or payment (migration 20261203000000_no_price).

const application = (over: Record<string, unknown> = {}) => ({
  accountId: randomUUID(),
  accountName: "Rina Wijaya",
  accountEmail: "rina@example.com",
  position: "CEO",
  company: "PT Contoh",
  phone: "+62 812 0000 0000",
  consentAt: new Date(),
  ...over,
});

async function acceptedMembership(accountId: string = randomUUID()) {
  const app = await cSuite.membershipApplication.create({ data: application({ accountId, status: "ACCEPTED", decidedAt: new Date() }) });
  return cSuite.membership.create({
    data: { accountId, accountName: "R", accountEmail: "r@example.com", applicationId: app.id, acceptedAt: new Date() },
  });
}

beforeEach(async () => {
  await resetCSuiteData();
});

describe("membership_application", () => {
  it("stores an application with no plan or price (SUBMITTED, a phone, no decision)", async () => {
    const saved = await cSuite.membershipApplication.create({ data: application() });
    expect(saved).toMatchObject({ status: "SUBMITTED", emailStatus: "PENDING", decidedAt: null });
    expect(Object.keys(saved)).not.toEqual(expect.arrayContaining(["planCode"]));
    expect(Object.keys(saved)).not.toEqual(expect.arrayContaining(["priceIdr"]));
  });

  it("accepts every C-suite officer, a business owner and a GM (migration 20261203040000_executive_positions)", async () => {
    for (const position of ["CEO", "COO", "CFO", "CIO", "CMO", "CTO", "OWNER", "GM"]) {
      await expect(cSuite.membershipApplication.create({ data: application({ position }) }), position).resolves.toMatchObject({ position });
    }
  });

  it("rejects any other position", async () => {
    for (const position of ["MANAGER", "CHRO", "cfo"]) {
      await expect(cSuite.membershipApplication.create({ data: application({ position }) }), position).rejects.toThrow(
        /membership_application_position|check constraint/i,
      );
    }
  });

  it("allows only the four statuses, and a decision time exactly when decided", async () => {
    await expect(cSuite.membershipApplication.create({ data: application({ status: "ACTIVE" }) })).rejects.toThrow();
    await expect(cSuite.membershipApplication.create({ data: application({ status: "ACCEPTED" }) })).rejects.toThrow(
      /membership_application_decided|check constraint/i,
    );
    await expect(cSuite.membershipApplication.create({ data: application({ decidedAt: new Date() }) })).rejects.toThrow();
  });

  it("keeps a phone until erased, and erases only closed applications", async () => {
    await expect(cSuite.membershipApplication.create({ data: application({ status: "DECLINED", decidedAt: new Date(), redactedAt: new Date() }) })).rejects.toThrow(
      /membership_application_redacted|check constraint/i,
    );
    await expect(cSuite.membershipApplication.create({ data: application({ phone: null, redactedAt: new Date() }) })).rejects.toThrow();
    const erased = await cSuite.membershipApplication.create({
      data: application({ status: "WITHDRAWN", decidedAt: new Date(), phone: null, message: null, redactedAt: new Date() }),
    });
    expect(erased.phone).toBeNull();
  });

  it("rejects an empty company, and a second SUBMITTED row for one account", async () => {
    await expect(cSuite.membershipApplication.create({ data: application({ company: "" }) })).rejects.toThrow();
    const accountId = randomUUID();
    await cSuite.membershipApplication.create({ data: application({ accountId }) });
    await expect(cSuite.membershipApplication.create({ data: application({ accountId }) })).rejects.toMatchObject({ code: "P2002" });
  });
});

describe("no price or payment tables", () => {
  it("has no plan, payment or price column left", async () => {
    const tables = await cSuite.$queryRaw<{ name: string }[]>`SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public'`;
    expect(tables.map((t) => t.name)).not.toEqual(expect.arrayContaining(["membership_plan"]));
    expect(tables.map((t) => t.name)).not.toEqual(expect.arrayContaining(["membership_payment"]));
    const cols = await cSuite.$queryRaw<{ name: string }[]>`SELECT column_name AS name FROM information_schema.columns WHERE table_schema = 'public' AND table_name IN ('membership', 'membership_application')`;
    for (const c of ["plan_code", "price_idr", "paid_through"]) expect(cols.map((r) => r.name)).not.toContain(c);
  });
});

describe("membership", () => {
  it("allows one membership that isn't cancelled per account", async () => {
    const first = await acceptedMembership();
    await expect(acceptedMembership(first.accountId)).rejects.toMatchObject({ code: "P2002" });
    await cSuite.membership.update({ where: { id: first.id }, data: { cancelledAt: new Date() } });
    await expect(acceptedMembership(first.accountId)).resolves.toBeTruthy();
  });

});

describe("c_suite_audit_event", () => {
  it("refuses updates and deletes", async () => {
    const e = await cSuite.auditEvent.create({ data: { actorName: "test", action: "APPLY" } });
    await expect(cSuite.auditEvent.update({ where: { id: e.id }, data: { detail: "x" } })).rejects.toThrow(/append-only/);
    await expect(cSuite.auditEvent.delete({ where: { id: e.id } })).rejects.toThrow(/append-only/);
  });
});
