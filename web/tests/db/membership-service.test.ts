import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Mailer, MailResult, MembershipNotice } from "@/lib/mailer";
import { createMembershipService } from "@/lib/membership-service";
import type { AdminUser } from "@/lib/session-service";
import { prisma } from "./client";
import { gg8 } from "./gg8-client";

function stubMailer(result: MailResult = { status: "SENT" }) {
  const notices: MembershipNotice[] = [];
  const mailer: Mailer = {
    async sendLeadNotice() {
      return { status: "SENT" };
    },
    async sendMembershipNotice(n) {
      notices.push(n);
      return result;
    },
    async sendCode() {
      return { status: "SENT" };
    },
    async sendEmailChanged() {
      return { status: "SENT" };
    },
  };
  return { mailer, notices };
}

// The applicant is a CCG account; in this database only its id, name and email are kept.
const account = (): AdminUser => ({ id: randomUUID(), email: "rina@example.com", name: "Rina Wijaya", role: "MEMBER" });
const valid = { position: "CEO", company: "PT Contoh", phone: "+62 812 0000 0000", message: "Two of us.", consent: true };

beforeEach(async () => {
  await gg8.membershipAttempt.deleteMany();
  await gg8.membershipApplication.deleteMany();
});

describe("MembershipService.submit", () => {
  it("stores the application in the GG8 database only, with the account's identity", async () => {
    const ccgBefore = { leads: await prisma.lead.count(), attempts: await prisma.leadAttempt.count() };
    const { mailer, notices } = stubMailer();
    const who = account();

    const receipt = await createMembershipService({ prisma: gg8, mailer }).submit(
      { ...valid, name: "Someone Else", email: "else@example.com" },
      who,
    );

    expect(receipt.ok).toBe(true);
    const row = await gg8.membershipApplication.findFirstOrThrow();
    expect(row).toMatchObject({
      accountId: who.id,
      accountName: "Rina Wijaya",
      accountEmail: "rina@example.com",
      position: "CEO",
      company: "PT Contoh",
      phone: "+62 812 0000 0000",
      message: "Two of us.",
      planCode: "gg8-monthly",
      priceIdr: 5_000_000,
      status: "SUBMITTED",
      emailStatus: "SENT",
    });
    expect(row.consentAt).toBeInstanceOf(Date);
    expect(notices).toEqual([expect.objectContaining({ position: "CEO", company: "PT Contoh", priceLabel: "Rp 5.000.000 per month" })]);
    expect({ leads: await prisma.lead.count(), attempts: await prisma.leadAttempt.count() }).toEqual(ccgBefore);
  });

  it("refuses a second open application from the same account", async () => {
    const service = createMembershipService({ prisma: gg8, mailer: stubMailer().mailer });
    const who = account();
    expect((await service.submit(valid, who)).ok).toBe(true);
    expect(await service.submit({ ...valid, company: "Another" }, who)).toEqual({ ok: false, error: "ALREADY_APPLIED" });
    expect(await gg8.membershipApplication.count()).toBe(1);
    expect(await service.openApplication(who.id)).toMatchObject({ id: expect.any(String) });
  });

  it("rate-limits the sixth attempt in 10 minutes, valid or not", async () => {
    const service = createMembershipService({ prisma: gg8, mailer: stubMailer().mailer });
    const who = account();
    for (let i = 0; i < 5; i += 1) {
      expect(await service.submit({ ...valid, consent: false }, who)).toEqual({ ok: false, error: "NO_CONSENT" });
    }
    expect(await service.submit(valid, who)).toEqual({ ok: false, error: "RATE_LIMITED" });
    expect(await gg8.membershipApplication.count()).toBe(0);
    // Another account is unaffected.
    expect((await service.submit(valid, account())).ok).toBe(true);
  });

  it("answers a filled spam trap like a success, storing and mailing nothing", async () => {
    const { mailer, notices } = stubMailer();
    const receipt = await createMembershipService({ prisma: gg8, mailer }).submit({ ...valid, companyWebsite: "x" }, account());
    expect(receipt.ok).toBe(true);
    expect(await gg8.membershipApplication.count()).toBe(0);
    expect(notices).toHaveLength(0);
  });

  it("rejects a bad position and missing consent", async () => {
    const service = createMembershipService({ prisma: gg8, mailer: stubMailer().mailer });
    expect(await service.submit({ ...valid, position: "Manager" }, account())).toEqual({ ok: false, error: "INVALID" });
    expect(await service.submit({ ...valid, consent: false }, account())).toEqual({ ok: false, error: "NO_CONSENT" });
    expect(await gg8.membershipApplication.count()).toBe(0);
  });

  it("keeps the application and records FAILED when the email fails", async () => {
    const { mailer } = stubMailer({ status: "FAILED", reason: "provider 503" });
    expect((await createMembershipService({ prisma: gg8, mailer }).submit(valid, account())).ok).toBe(true);
    expect((await gg8.membershipApplication.findFirstOrThrow()).emailStatus).toBe("FAILED");
  });
});
