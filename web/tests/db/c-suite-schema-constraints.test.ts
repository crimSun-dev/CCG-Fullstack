import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { C_SUITE_PLAN } from "@/content/c-suite-membership-copy";
import { cSuite, resetCSuiteData } from "./c-suite-client";

// The GG8 section's own database enforces the membership rules even if the code drifts.

const application = (over: Record<string, unknown> = {}) => ({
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

async function acceptedMembership(accountId: string = randomUUID()) {
  const app = await cSuite.membershipApplication.create({ data: application({ accountId, status: "ACCEPTED", decidedAt: new Date() }) });
  return cSuite.membership.create({
    data: { accountId, accountName: "R", accountEmail: "r@example.com", applicationId: app.id, planCode: "gg8-monthly", priceIdr: 5_000_000, acceptedAt: new Date() },
  });
}

beforeEach(async () => {
  await resetCSuiteData();
});

describe("membership_application", () => {
  it("accepts the old server's insert shape (SUBMITTED, gg8-monthly at 5,000,000, a phone, no decision)", async () => {
    const saved = await cSuite.membershipApplication.create({ data: application() });
    expect(saved).toMatchObject({ status: "SUBMITTED", emailStatus: "PENDING", priceIdr: 5_000_000, decidedAt: null });
  });

  it("rejects a position outside CEO, OWNER and GM", async () => {
    await expect(cSuite.membershipApplication.create({ data: application({ position: "MANAGER" }) })).rejects.toThrow(
      /membership_application_position|check constraint/i,
    );
  });

  it("rejects a price that doesn't match a stored plan", async () => {
    await expect(cSuite.membershipApplication.create({ data: application({ priceIdr: 4_000_000 }) })).rejects.toThrow();
    await expect(cSuite.membershipApplication.create({ data: application({ planCode: "cs-yearly" }) })).rejects.toThrow();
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

describe("membership_plan", () => {
  it("is append-only", async () => {
    await expect(cSuite.membershipPlan.update({ where: { code: "gg8-monthly" }, data: { priceIdr: 6_000_000 } })).rejects.toThrow(/append-only/);
    await expect(cSuite.membershipPlan.delete({ where: { code: "gg8-monthly" } })).rejects.toThrow(/append-only/);
  });

  it("holds the listing's plan at the listing's price", async () => {
    const plan = await cSuite.membershipPlan.findUnique({ where: { code: C_SUITE_PLAN.code } });
    expect(plan).toMatchObject({ code: C_SUITE_PLAN.code, priceIdr: C_SUITE_PLAN.priceIdr, currency: "IDR" });
  });
});

describe("membership and payments", () => {
  it("allows one membership that isn't cancelled per account", async () => {
    const first = await acceptedMembership();
    await expect(acceptedMembership(first.accountId)).rejects.toMatchObject({ code: "P2002" });
    await cSuite.membership.update({ where: { id: first.id }, data: { cancelledAt: new Date() } });
    await expect(acceptedMembership(first.accountId)).resolves.toBeTruthy();
  });

  it("rejects a payment whose amount isn't months × unit price, and months outside 1–12", async () => {
    const m = await acceptedMembership();
    const payment = (over: Record<string, unknown>) => ({
      membershipId: m.id,
      months: 1,
      unitPriceIdr: 5_000_000,
      amountIdr: 5_000_000,
      paidOn: new Date("2026-12-15T00:00:00Z"),
      reference: "INV-1",
      recordedByAccountId: randomUUID(),
      recordedByName: "Admin",
      ...over,
    });
    await expect(cSuite.membershipPayment.create({ data: payment({ amountIdr: 4_000_000 }) })).rejects.toThrow(/membership_payment_amount|check constraint/i);
    await expect(cSuite.membershipPayment.create({ data: payment({ months: 0, amountIdr: 0 }) })).rejects.toThrow();
    await expect(cSuite.membershipPayment.create({ data: payment({ months: 13, amountIdr: 65_000_000 }) })).rejects.toThrow();
    await expect(cSuite.membershipPayment.create({ data: payment({}) })).resolves.toBeTruthy();
  });
});

describe("gg8_audit_event", () => {
  it("refuses updates and deletes", async () => {
    const e = await cSuite.auditEvent.create({ data: { actorName: "test", action: "APPLY" } });
    await expect(cSuite.auditEvent.update({ where: { id: e.id }, data: { detail: "x" } })).rejects.toThrow(/append-only/);
    await expect(cSuite.auditEvent.delete({ where: { id: e.id } })).rejects.toThrow(/append-only/);
  });
});
