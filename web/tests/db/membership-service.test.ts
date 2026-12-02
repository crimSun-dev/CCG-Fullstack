import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Mailer, MailResult, MembershipNotice } from "@/lib/mailer";
import { createMembershipService } from "@/lib/membership-service";
import type { AdminUser } from "@/lib/session-service";
import { prisma } from "./client";
import { cSuite, resetCSuiteData } from "./c-suite-client";
import { testLimiter } from "./limiter";

function stubMailer(result: MailResult = { status: "SENT" }) {
  const notices: MembershipNotice[] = [];
  const mailer: Mailer = {
    sendLeadNotice: async () => ({ status: "SENT" }),
    sendMembershipNotice: async (n) => {
      notices.push(n);
      return result;
    },
    sendMembershipDecision: async () => ({ status: "SENT" }),
    sendCode: async () => ({ status: "SENT" }),
    sendEmailChanged: async () => ({ status: "SENT" }),
  };
  return { mailer, notices };
}

const service = (mailer: Mailer = stubMailer().mailer) => createMembershipService({ prisma: cSuite, mailer, limiter: testLimiter });

// The applicant is a CCG account; in this database only its id, name and email are kept.
const account = (): AdminUser => ({ id: randomUUID(), email: "rina@example.com", name: "Rina Wijaya", role: "MEMBER" });
const valid = { position: "CEO", company: "PT Contoh", phone: "+62 812 0000 0000", message: "Two of us.", consent: true };

beforeEach(async () => {
  await resetCSuiteData();
  await prisma.rateLimitCounter.deleteMany();
});

describe("MembershipService.submit", () => {
  it("stores the application in the GG8 database only, with the account's identity and an APPLY audit event", async () => {
    const ccgBefore = { leads: await prisma.lead.count() };
    const { mailer, notices } = stubMailer();
    const who = account();

    const receipt = await service(mailer).submit({ ...valid, name: "Someone Else", email: "else@example.com" }, who);

    expect(receipt.ok).toBe(true);
    const row = await cSuite.membershipApplication.findFirstOrThrow();
    expect(row).toMatchObject({
      accountId: who.id,
      accountName: "Rina Wijaya",
      accountEmail: "rina@example.com",
      position: "CEO",
      company: "PT Contoh",
      planCode: "gg8-monthly",
      priceIdr: 5_000_000,
      status: "SUBMITTED",
      emailStatus: "SENT",
    });
    expect(notices).toEqual([expect.objectContaining({ position: "CEO", company: "PT Contoh", priceLabel: "Rp 5.000.000 per month" })]);
    expect(await cSuite.auditEvent.count({ where: { applicationId: row.id, action: "APPLY", actorAccountId: who.id } })).toBe(1);
    expect(await cSuite.membershipAttempt.count()).toBe(0);
    expect({ leads: await prisma.lead.count() }).toEqual(ccgBefore);
  });

  it("refuses a second open application, and allows applying again after a decline", async () => {
    const who = account();
    expect((await service().submit(valid, who)).ok).toBe(true);
    expect(await service().submit({ ...valid, company: "Another" }, who)).toEqual({ ok: false, error: "ALREADY_APPLIED" });
    await cSuite.membershipApplication.updateMany({ where: { accountId: who.id }, data: { status: "DECLINED", decidedAt: new Date() } });
    expect((await service().submit(valid, who)).ok).toBe(true);
    expect(await cSuite.membershipApplication.count({ where: { accountId: who.id } })).toBe(2);
  });

  it("refuses a member with 409 ALREADY_MEMBER", async () => {
    const who = account();
    expect((await service().submit(valid, who)).ok).toBe(true);
    const app = await cSuite.membershipApplication.findFirstOrThrow({ where: { accountId: who.id } });
    await cSuite.membershipApplication.update({ where: { id: app.id }, data: { status: "ACCEPTED", decidedAt: new Date() } });
    await cSuite.membership.create({
      data: { accountId: who.id, accountName: who.name, accountEmail: who.email, applicationId: app.id, planCode: "gg8-monthly", priceIdr: 5_000_000, acceptedAt: new Date() },
    });
    expect(await service().submit(valid, who)).toEqual({ ok: false, error: "ALREADY_MEMBER" });
  });

  it("counts duplicates: five get 409, the sixth 429", async () => {
    const who = account();
    expect((await service().submit(valid, who)).ok).toBe(true);
    // The application is now older than the window; only the duplicates count.
    await prisma.rateLimitCounter.deleteMany();
    for (let i = 0; i < 5; i += 1) expect(await service().submit(valid, who)).toEqual({ ok: false, error: "ALREADY_APPLIED" });
    expect(await service().submit(valid, who)).toEqual({ ok: false, error: "RATE_LIMITED" });
  });

  it("rate-limits the sixth attempt in 10 minutes, valid or not, per account", async () => {
    const who = account();
    for (let i = 0; i < 5; i += 1) expect(await service().submit({ ...valid, consent: false }, who)).toEqual({ ok: false, error: "NO_CONSENT" });
    expect(await service().submit(valid, who)).toEqual({ ok: false, error: "RATE_LIMITED" });
    expect(await cSuite.membershipApplication.count()).toBe(0);
    expect((await service().submit(valid, account())).ok).toBe(true);
  });

  it("answers a filled spam trap like a success, storing and mailing nothing", async () => {
    const { mailer, notices } = stubMailer();
    expect((await service(mailer).submit({ ...valid, companyWebsite: "x" }, account())).ok).toBe(true);
    expect(await cSuite.membershipApplication.count()).toBe(0);
    expect(notices).toHaveLength(0);
  });

  it("rejects a bad position and missing consent", async () => {
    expect(await service().submit({ ...valid, position: "Manager" }, account())).toEqual({ ok: false, error: "INVALID" });
    expect(await service().submit({ ...valid, consent: false }, account())).toEqual({ ok: false, error: "NO_CONSENT" });
    expect(await cSuite.membershipApplication.count()).toBe(0);
  });

  it("keeps the application and records FAILED when the email fails", async () => {
    const { mailer } = stubMailer({ status: "FAILED", reason: "provider 503" });
    expect((await service(mailer).submit(valid, account())).ok).toBe(true);
    expect((await cSuite.membershipApplication.findFirstOrThrow()).emailStatus).toBe("FAILED");
  });
});
