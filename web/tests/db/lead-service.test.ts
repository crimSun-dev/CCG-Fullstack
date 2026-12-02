import { beforeEach, describe, expect, it } from "vitest";
import { createLeadService, type RequestMeta } from "@/lib/lead-service";
import type { Mailer, MailResult } from "@/lib/mailer";
import { prisma } from "./client";
import { testLimiter } from "./limiter";
import { FORMER } from "../former-names";


function stubMailer(result: MailResult | (() => Promise<MailResult>)): Mailer & { calls: number } {
  const mailer = {
    calls: 0,
    async sendLeadNotice() {
      mailer.calls += 1;
      return typeof result === "function" ? result() : result;
    },
    async sendMembershipNotice(): Promise<MailResult> {
      return { status: "SENT" };
    },
    async sendMembershipDecision(): Promise<MailResult> {
      return { status: "SENT" };
    },
    async sendCode(): Promise<MailResult> {
      return { status: "SENT" };
    },
    async sendEmailChanged(): Promise<MailResult> {
      return { status: "SENT" };
    },
  };
  return mailer;
}

// Each test gets its own IP so the rate limit never leaks between tests.
let ipCounter = 0;
const freshMeta = (): RequestMeta => ({ ip: `198.51.100.${++ipCounter}`, userAgent: "vitest" });

const valid = {
  name: "Dewi Lestari",
  email: "dewi@example.com",
  interest: "group-coaching",
  consent: true,
};

beforeEach(async () => {
  await prisma.lead.deleteMany();
  await prisma.leadAttempt.deleteMany();
  await prisma.rateLimitCounter.deleteMany();
});

describe("LeadService.submit", () => {
  it("saves a valid lead and marks the email SENT", async () => {
    const mailer = stubMailer({ status: "SENT" });
    const service = createLeadService({ prisma, mailer, limiter: testLimiter });

    const receipt = await service.submit(valid, freshMeta());

    expect(receipt.ok).toBe(true);
    const rows = await prisma.lead.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ email: "dewi@example.com", emailStatus: "SENT", interest: "group-coaching" });
    expect(rows[0]?.consentAt).toBeInstanceOf(Date);
    expect(mailer.calls).toBe(1);
  });

  it("test_lead_requires_consent", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    const receipt = await service.submit({ ...valid, consent: false }, freshMeta());
    expect(receipt).toEqual({ ok: false, error: "NO_CONSENT" });
    expect(await prisma.lead.count()).toBe(0);
  });

  it("test_lead_rejects_internship_interest", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    const receipt = await service.submit({ ...valid, interest: "internship" }, freshMeta());
    expect(receipt).toEqual({ ok: false, error: "INVALID" });
    expect(await prisma.lead.count()).toBe(0);
  });

  it("test_lead_honeypot_inserts_nothing", async () => {
    const mailer = stubMailer({ status: "SENT" });
    const service = createLeadService({ prisma, mailer, limiter: testLimiter });
    const receipt = await service.submit({ ...valid, companyWebsite: "http://spam.example" }, freshMeta());
    expect(receipt.ok).toBe(true);
    expect(await prisma.lead.count()).toBe(0);
    expect(mailer.calls).toBe(0);
  });

  it("test_lead_rate_limit_sixth_attempt", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    const meta = freshMeta();

    // Five posts, valid and invalid mixed, each judged on its own merits.
    expect((await service.submit(valid, meta)).ok).toBe(true);
    expect(await service.submit({ ...valid, consent: false }, meta)).toEqual({ ok: false, error: "NO_CONSENT" });
    expect((await service.submit({ ...valid, email: "two@example.com" }, meta)).ok).toBe(true);
    expect(await service.submit({ ...valid, interest: "camp" }, meta)).toEqual({ ok: false, error: "INVALID" });
    expect((await service.submit({ ...valid, email: "three@example.com" }, meta)).ok).toBe(true);
    expect(await prisma.lead.count()).toBe(3);

    const sixth = await service.submit({ ...valid, email: "six@example.com" }, meta);
    expect(sixth).toEqual({ ok: false, error: "RATE_LIMITED" });
    expect(await prisma.lead.count()).toBe(3);

    // A different visitor is unaffected.
    expect((await service.submit(valid, freshMeta())).ok).toBe(true);
  });

  it("stores only a salted hash of the IP, in the shared limiter, and writes no lead_attempt row", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    const meta = freshMeta();
    await service.submit(valid, meta);
    expect(await prisma.leadAttempt.count()).toBe(0);
    const rows = await prisma.rateLimitCounter.findMany({ where: { bucket: "lead.ip" } });
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows)).not.toContain(meta.ip);
  });

  it("test_lead_saved_when_mailer_fails", async () => {
    const service = createLeadService({
      prisma,
      mailer: stubMailer({ status: "FAILED", reason: "provider 503" }),
      limiter: testLimiter,
    });
    const receipt = await service.submit(valid, freshMeta());
    expect(receipt.ok).toBe(true);
    const row = await prisma.lead.findFirstOrThrow();
    expect(row.emailStatus).toBe("FAILED");
    expect(row.email).toBe("dewi@example.com");
  });

  it("test_lead_unicode_name_round_trips", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    const name = ("Siti Nurhaliza 김민준 สมชาย Ñúñez " + "李".repeat(80)).slice(0, 80);
    expect([...name].length).toBe(80);

    const receipt = await service.submit({ ...valid, name }, freshMeta());
    expect(receipt.ok).toBe(true);
    const row = await prisma.lead.findFirstOrThrow();
    expect(row.name).toBe(name);
  });
});

describe("LeadService.submit after the C-Suite section moved out", () => {
  it("keeps the public submit() on channel CCG with no account, and closed to C-Suite interests old and new", async () => {
    const service = createLeadService({ prisma, mailer: stubMailer({ status: "SENT" }), limiter: testLimiter });
    expect(await service.submit({ ...valid, interest: "c-suite-event" }, freshMeta())).toEqual({ ok: false, error: "INVALID" });
    expect(await service.submit({ ...valid, interest: FORMER.interests[0] }, freshMeta())).toEqual({ ok: false, error: "INVALID" });
    expect(await prisma.lead.count()).toBe(0);

    expect((await service.submit({ ...valid, interest: "leadership-advisory" }, freshMeta())).ok).toBe(true);
    expect(await prisma.lead.findFirstOrThrow()).toMatchObject({ channel: "CCG", accountId: null, interest: "leadership-advisory" });
  });
});
