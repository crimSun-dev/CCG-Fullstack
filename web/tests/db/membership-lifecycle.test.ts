import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Mailer, MembershipDecisionMessage } from "@/lib/mailer";
import { createMembershipLifecycle } from "@/lib/membership-lifecycle";
import { cSuite, resetCSuiteData } from "./c-suite-client";

const admin = { id: randomUUID(), name: "Admin One" };
const admin2 = { id: randomUUID(), name: "Admin Two" };

function lifecycle(opts: { now?: () => Date; failMail?: boolean } = {}) {
  const decisions: MembershipDecisionMessage[] = [];
  const mailer: Mailer = {
    sendLeadNotice: async () => ({ status: "SENT" }),
    sendMembershipNotice: async () => ({ status: "SENT" }),
    sendMembershipDecision: async (m) => {
      decisions.push(m);
      return opts.failMail ? { status: "FAILED", reason: "provider down" } : { status: "SENT" };
    },
    sendCode: async () => ({ status: "SENT" }),
    sendEmailChanged: async () => ({ status: "SENT" }),
  };
  return { lc: createMembershipLifecycle({ prisma: cSuite, mailer, now: opts.now }), decisions };
}

async function submitted(over: Record<string, unknown> = {}) {
  return cSuite.membershipApplication.create({
    data: {
      accountId: randomUUID(),
      accountName: "Rina Wijaya",
      accountEmail: "rina@example.com",
      position: "CEO",
      company: "PT Contoh",
      phone: "+62 812",
      message: "Hello",
      consentAt: new Date(),
      ...over,
    },
  });
}

const audits = (where: { applicationId?: string; membershipId?: string }) => cSuite.auditEvent.findMany({ where });

beforeEach(async () => {
  await resetCSuiteData();
});

describe("decisions", () => {
  it("accept creates an ACTIVE membership from the application's snapshot, with no price, and emails the applicant", async () => {
    const app = await submitted();
    const { lc, decisions } = lifecycle();
    const result = await lc.decide(admin, app.id, "ACCEPT");
    expect(result).toMatchObject({ ok: true, status: "ACCEPTED" });
    const m = await cSuite.membership.findUniqueOrThrow({ where: { applicationId: app.id } });
    expect(m).toMatchObject({ accountId: app.accountId, accountEmail: "rina@example.com", cancelledAt: null });
    expect(Object.keys(m)).not.toEqual(expect.arrayContaining(["priceIdr"]));
    expect(await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: app.id } })).toMatchObject({
      status: "ACCEPTED",
      decidedByName: "Admin One",
      decisionEmailStatus: "SENT",
    });
    expect(decisions).toEqual([expect.objectContaining({ to: "rina@example.com", decision: "ACCEPTED" })]);
    expect(decisions[0]).not.toHaveProperty("priceLabel");
    const events = await audits({ applicationId: app.id });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ action: "ACCEPT", actorAccountId: admin.id, membershipId: m.id });
  });

  it("decline records the note, creates no membership, and a failed email doesn't undo it", async () => {
    const app = await submitted();
    const { lc } = lifecycle({ failMail: true });
    expect(await lc.decide(admin, app.id, "DECLINE", "  Not this round.  ")).toMatchObject({ ok: true, status: "DECLINED" });
    expect(await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: app.id } })).toMatchObject({
      status: "DECLINED",
      decisionNote: "Not this round.",
      decisionEmailStatus: "FAILED",
    });
    expect(await cSuite.membership.count()).toBe(0);
    expect((await audits({ applicationId: app.id })).map((e) => e.action)).toEqual(["DECLINE"]);
  });

  it("two concurrent decisions: one succeeds, the other is ALREADY_DECIDED", async () => {
    const app = await submitted();
    const { lc } = lifecycle();
    const results = await Promise.all([lc.decide(admin, app.id, "ACCEPT"), lc.decide(admin2, app.id, "DECLINE")]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toEqual([{ ok: false, error: "ALREADY_DECIDED" }]);
    expect(await audits({ applicationId: app.id })).toHaveLength(1);
  });

  it("refuses a decided application, an unknown one, and a second live membership", async () => {
    const { lc } = lifecycle();
    const app = await submitted();
    await lc.decide(admin, app.id, "DECLINE");
    expect(await lc.decide(admin, app.id, "ACCEPT")).toEqual({ ok: false, error: "ALREADY_DECIDED" });
    expect(await lc.decide(admin, randomUUID(), "ACCEPT")).toEqual({ ok: false, error: "NOT_FOUND" });

    const first = await submitted();
    await lc.decide(admin, first.id, "ACCEPT");
    // Same account, a second SUBMITTED application while the first is a live membership.
    const second = await submitted({ accountId: first.accountId });
    expect(await lc.decide(admin, second.id, "ACCEPT")).toEqual({ ok: false, error: "ALREADY_MEMBER" });
    expect((await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: second.id } })).status).toBe("SUBMITTED");
  });
});

describe("withdrawal", () => {
  it("only the owning account withdraws, only while SUBMITTED", async () => {
    const app = await submitted();
    const { lc } = lifecycle();
    expect(await lc.withdraw({ id: randomUUID(), name: "Someone" })).toEqual({ ok: false, error: "NOTHING_TO_WITHDRAW" });
    expect(await lc.withdraw({ id: app.accountId, name: "Rina" })).toEqual({ ok: true });
    expect(await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: app.id } })).toMatchObject({ status: "WITHDRAWN", decidedByAccountId: null });
    expect(await lc.withdraw({ id: app.accountId, name: "Rina" })).toEqual({ ok: false, error: "NOTHING_TO_WITHDRAW" });
    expect((await audits({ applicationId: app.id })).map((e) => e.action)).toEqual(["WITHDRAW"]);
    expect(await lc.accountView(app.accountId)).toEqual({ kind: "FORM", lastStatus: "WITHDRAWN" });
  });
});

describe("membership state, cancellation and the applicant's view", () => {
  async function member(lc: ReturnType<typeof lifecycle>["lc"]) {
    const app = await submitted();
    const result = await lc.decide(admin, app.id, "ACCEPT");
    if (!result.ok || !result.membershipId) throw new Error("accept failed");
    return { accountId: app.accountId, membershipId: result.membershipId };
  }

  it("an accepted member is ACTIVE, shown with the date accepted, and stays active as time passes", async () => {
    let now = new Date("2027-01-02T03:00:00Z");
    const { lc } = lifecycle({ now: () => now });
    const { accountId } = await member(lc);
    expect(await lc.accountView(accountId)).toEqual({ kind: "MEMBER", acceptedOn: "2027-01-02" });
    expect(await lc.isActiveCSuiteMember(accountId)).toBe(true);
    now = new Date("2029-06-30T03:00:00Z");
    expect(await lc.isActiveCSuiteMember(accountId)).toBe(true);
    expect(await lc.accountView(accountId)).toEqual({ kind: "MEMBER", acceptedOn: "2027-01-02" });
  });

  it("cancel ends it, a second cancel is ALREADY_CANCELLED, and the account may apply again", async () => {
    const { lc } = lifecycle();
    const { accountId, membershipId } = await member(lc);
    expect(await lc.cancel(admin, membershipId, "Moved abroad")).toEqual({ ok: true });
    expect(await cSuite.membership.findUniqueOrThrow({ where: { id: membershipId } })).toMatchObject({
      cancelledByName: "Admin One",
      cancelNote: "Moved abroad",
    });
    expect(await lc.cancel(admin, membershipId)).toEqual({ ok: false, error: "ALREADY_CANCELLED" });
    expect(await lc.cancel(admin, randomUUID())).toEqual({ ok: false, error: "NOT_FOUND" });
    expect(await lc.isActiveCSuiteMember(accountId)).toBe(false);
    expect(await lc.accountView(accountId)).toEqual({ kind: "FORM", lastStatus: "CANCELLED" });
    expect((await audits({ membershipId })).map((e) => e.action).sort()).toEqual(["ACCEPT", "CANCEL"]);
  });

  it("offers no way to record a payment", () => {
    const { lc } = lifecycle();
    expect("recordPayment" in lc).toBe(false);
  });
});

describe("retention", () => {
  it("erases phone and message 12 months after a decline or withdrawal, keeps the rest, and stops at the batch size", async () => {
    const now = new Date("2027-12-10T00:00:00Z");
    const { lc } = lifecycle({ now: () => now });
    const old = await submitted({ status: "DECLINED", decidedAt: new Date("2026-12-08T00:00:00Z") });
    const recent = await submitted({ status: "DECLINED", decidedAt: new Date("2027-01-10T00:00:00Z") });
    const accepted = await submitted({ status: "ACCEPTED", decidedAt: new Date("2025-01-01T00:00:00Z") });

    expect(await lc.redactExpired()).toBe(1);
    expect(await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: old.id } })).toMatchObject({
      phone: null,
      message: null,
      accountName: "Rina Wijaya",
      company: "PT Contoh",
      status: "DECLINED",
    });
    expect((await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: recent.id } })).phone).toBe("+62 812");
    expect((await cSuite.membershipApplication.findUniqueOrThrow({ where: { id: accepted.id } })).phone).toBe("+62 812");
    expect(await audits({ applicationId: old.id })).toEqual([expect.objectContaining({ action: "REDACT", actorAccountId: null })]);

    for (let i = 0; i < 3; i += 1) await submitted({ status: "WITHDRAWN", decidedAt: new Date("2026-01-01T00:00:00Z") });
    expect(await lc.redactExpired(2)).toBe(2);
    expect(await lc.redactExpired(2)).toBe(1);
    expect(await lc.redactExpired(2)).toBe(0);
  });
});
