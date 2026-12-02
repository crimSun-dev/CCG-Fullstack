import { randomUUID } from "node:crypto";
import { C_SUITE_NAMES } from "./c-suite-brand";
import type { CSuitePrismaClient } from "./c-suite-db";
import type { Mailer } from "./mailer";
import type { AdminUser } from "./session-service";

// The C-Suite membership lifecycle, after an application is submitted: staff decisions, applicant
// withdrawal, memberships, cancellation, retention erasure. Every change is one C-Suite transaction
// together with its audit event, guarded so that concurrent requests can't both take effect. There
// is no price and no payment: a membership is active from acceptance until it is cancelled.

// ---------------------------------------------------------------------------------------------
// Dates. Calendar dates are "YYYY-MM-DD" strings in Asia/Jakarta terms.

const JAKARTA = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" });

export function todayJakarta(now: Date = new Date()): string {
  return JAKARTA.format(now);
}

export type MembershipState = "ACTIVE" | "CANCELLED";

// Active from acceptance until cancelled. No date, payment or price affects it.
export function membershipState(m: { cancelledAt: Date | null }): MembershipState {
  return m.cancelledAt ? "CANCELLED" : "ACTIVE";
}

const dateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);

// ---------------------------------------------------------------------------------------------
// The service.

export type Decision = "ACCEPT" | "DECLINE";
type Actor = Pick<AdminUser, "id" | "name">;

export type DecideResult =
  | { ok: true; status: "ACCEPTED" | "DECLINED"; membershipId: string | null }
  | { ok: false; error: "NOT_FOUND" | "ALREADY_DECIDED" | "ALREADY_MEMBER" | "INVALID" };
export type WithdrawResult = { ok: true } | { ok: false; error: "NOTHING_TO_WITHDRAW" };
export type CancelResult = { ok: true } | { ok: false; error: "NOT_FOUND" | "ALREADY_CANCELLED" | "INVALID" };

export type AccountView =
  | { kind: "FORM"; lastStatus: "DECLINED" | "WITHDRAWN" | "CANCELLED" | null }
  | { kind: "SUBMITTED"; applicationId: string; submittedOn: string }
  | { kind: "MEMBER"; acceptedOn: string };

export interface MembershipLifecycle {
  decide(actor: Actor, applicationId: string, decision: Decision, note?: string): Promise<DecideResult>;
  withdraw(account: Pick<AdminUser, "id" | "name">): Promise<WithdrawResult>;
  cancel(actor: Actor, membershipId: string, note?: string): Promise<CancelResult>;
  accountView(accountId: string): Promise<AccountView>;
  isActiveCSuiteMember(accountId: string): Promise<boolean>;
  // Erases phone and message on DECLINED and WITHDRAWN applications decided more than 12 months
  // ago, at most `limit` at a time. Returns how many were erased.
  redactExpired(limit?: number): Promise<number>;
}

export const NOTE_MAX = 1000;
export const RETENTION_MONTHS = 12;

const cleanNote = (note: string | undefined) => {
  const n = (note ?? "").trim();
  return n ? n : null;
};

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

class Rollback<T> extends Error {
  constructor(readonly result: T) {
    super("rollback");
  }
}

export function createMembershipLifecycle(deps: {
  prisma: CSuitePrismaClient;
  mailer: Mailer;
  now?: () => Date;
}): MembershipLifecycle {
  const { prisma, mailer } = deps;
  const now = deps.now ?? (() => new Date());

  async function liveMembership(accountId: string) {
    return prisma.membership.findFirst({ where: { accountId, cancelledAt: null } });
  }

  return {
    async decide(actor, applicationId, decision, note) {
      const n = cleanNote(note);
      if (n !== null && [...n].length > NOTE_MAX) return { ok: false, error: "INVALID" };
      const at = now();
      const status = decision === "ACCEPT" ? "ACCEPTED" : "DECLINED";

      let result: DecideResult;
      let app: { accountEmail: string; accountName: string } | null = null;
      try {
        result = await prisma.$transaction(async (tx) => {
          // Guarded on SUBMITTED: of two concurrent decisions, the second updates no row.
          const { count } = await tx.membershipApplication.updateMany({
            where: { id: applicationId, status: "SUBMITTED" },
            data: {
              status,
              decidedAt: at,
              decidedByAccountId: actor.id,
              decidedByName: actor.name,
              decisionNote: n,
              decisionEmailStatus: "PENDING",
            },
          });
          if (count !== 1) {
            const exists = await tx.membershipApplication.findUnique({ where: { id: applicationId }, select: { id: true } });
            throw new Rollback<DecideResult>({ ok: false, error: exists ? "ALREADY_DECIDED" : "NOT_FOUND" });
          }
          const row = await tx.membershipApplication.findUniqueOrThrow({ where: { id: applicationId } });
          app = row;
          let membershipId: string | null = null;
          if (decision === "ACCEPT") {
            const created = await tx.membership.create({
              data: {
                accountId: row.accountId,
                accountName: row.accountName,
                accountEmail: row.accountEmail,
                applicationId: row.id,
                acceptedAt: at,
              },
            });
            membershipId = created.id;
          }
          await tx.auditEvent.create({
            data: {
              id: randomUUID(),
              at,
              actorAccountId: actor.id,
              actorName: actor.name,
              action: decision,
              applicationId,
              membershipId,
            },
          });
          return { ok: true as const, status, membershipId };
        });
      } catch (err) {
        if (err instanceof Rollback) return err.result as DecideResult;
        // membership_one_live: the account already has a membership that isn't cancelled.
        if (isUniqueViolation(err)) return { ok: false, error: "ALREADY_MEMBER" };
        throw err;
      }

      // After commit: a failed email never undoes the decision.
      const decided = app as { accountEmail: string; accountName: string } | null;
      if (decided) {
        const mail = await mailer.sendMembershipDecision({
          to: decided.accountEmail,
          name: decided.accountName,
          decision: status,
          planName: C_SUITE_NAMES.membership,
        });
        if (mail.status === "FAILED") console.warn(`[membership] decision email failed for ${applicationId}: ${mail.reason}`);
        await prisma.membershipApplication.update({ where: { id: applicationId }, data: { decisionEmailStatus: mail.status } });
      }
      return result;
    },

    async withdraw(account) {
      const at = now();
      return prisma.$transaction(async (tx) => {
        const open = await tx.membershipApplication.findFirst({
          where: { accountId: account.id, status: "SUBMITTED" },
          select: { id: true },
        });
        if (!open) return { ok: false as const, error: "NOTHING_TO_WITHDRAW" as const };
        const { count } = await tx.membershipApplication.updateMany({
          where: { id: open.id, status: "SUBMITTED" },
          data: { status: "WITHDRAWN", decidedAt: at },
        });
        if (count !== 1) return { ok: false as const, error: "NOTHING_TO_WITHDRAW" as const };
        await tx.auditEvent.create({
          data: { id: randomUUID(), at, actorAccountId: account.id, actorName: account.name, action: "WITHDRAW", applicationId: open.id },
        });
        return { ok: true as const };
      });
    },

    async cancel(actor, membershipId, note) {
      const n = cleanNote(note);
      if (n !== null && [...n].length > NOTE_MAX) return { ok: false, error: "INVALID" };
      const at = now();
      return prisma.$transaction(async (tx) => {
        const { count } = await tx.membership.updateMany({
          where: { id: membershipId, cancelledAt: null },
          data: { cancelledAt: at, cancelledByAccountId: actor.id, cancelledByName: actor.name, cancelNote: n },
        });
        if (count !== 1) {
          const exists = await tx.membership.findUnique({ where: { id: membershipId }, select: { id: true } });
          return { ok: false as const, error: exists ? ("ALREADY_CANCELLED" as const) : ("NOT_FOUND" as const) };
        }
        await tx.auditEvent.create({
          data: { id: randomUUID(), at, actorAccountId: actor.id, actorName: actor.name, action: "CANCEL", membershipId },
        });
        return { ok: true as const };
      });
    },

    async accountView(accountId) {
      const membership = await liveMembership(accountId);
      if (membership) return { kind: "MEMBER", acceptedOn: todayJakarta(membership.acceptedAt) };
      const latest = await prisma.membershipApplication.findFirst({
        where: { accountId },
        orderBy: { createdAt: "desc" },
        select: { id: true, status: true, createdAt: true },
      });
      if (latest?.status === "SUBMITTED") {
        return { kind: "SUBMITTED", applicationId: latest.id, submittedOn: todayJakarta(latest.createdAt) };
      }
      if (latest?.status === "ACCEPTED") return { kind: "FORM", lastStatus: "CANCELLED" };
      return { kind: "FORM", lastStatus: latest ? (latest.status as "DECLINED" | "WITHDRAWN") : null };
    },

    async isActiveCSuiteMember(accountId) {
      return !!(await liveMembership(accountId));
    },

    async redactExpired(limit = 100) {
      const at = now();
      const cutoff = new Date(at);
      cutoff.setUTCMonth(cutoff.getUTCMonth() - RETENTION_MONTHS);
      return prisma.$transaction(async (tx) => {
        const due = await tx.membershipApplication.findMany({
          where: { status: { in: ["DECLINED", "WITHDRAWN"] }, redactedAt: null, decidedAt: { lt: cutoff } },
          select: { id: true },
          orderBy: { decidedAt: "asc" },
          take: limit,
        });
        if (due.length === 0) return 0;
        const ids = due.map((d) => d.id);
        const { count } = await tx.membershipApplication.updateMany({
          where: { id: { in: ids }, redactedAt: null },
          data: { phone: null, message: null, redactedAt: at },
        });
        await tx.auditEvent.createMany({
          data: ids.map((id) => ({ id: randomUUID(), at, actorAccountId: null, actorName: "system", action: "REDACT", applicationId: id })),
        });
        return count;
      });
    },
  };
}

// "31 March 2027" for a calendar date.
const LONG_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export function longDate(value: string): string {
  return LONG_DATE.format(dateOnly(value));
}
