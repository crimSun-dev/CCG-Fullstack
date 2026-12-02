import { randomUUID } from "node:crypto";
import { C_SUITE_NAMES } from "./c-suite-brand";
import type { CSuitePrismaClient } from "./c-suite-db";
import type { Mailer } from "./mailer";
import type { AdminUser } from "./session-service";

// The GG8 membership lifecycle, after an application is submitted: staff decisions, applicant
// withdrawal, memberships, hand-recorded payments, cancellation, retention erasure. Every change is
// one GG8 transaction together with its audit event, guarded so that concurrent requests can't both
// take effect. Membership state is derived from its dates (membershipState), never stored.

// ---------------------------------------------------------------------------------------------
// Dates. Calendar dates are "YYYY-MM-DD" strings in Asia/Jakarta terms.

const JAKARTA = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" });

export function todayJakarta(now: Date = new Date()): string {
  return JAKARTA.format(now);
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// A month as one number (year × 12 + month index), so months add and compare simply.
const monthKey = (ymd: string) => Number(ymd.slice(0, 4)) * 12 + (Number(ymd.slice(5, 7)) - 1);

// The last day of the month `key`.
export function endOfMonthKey(key: number): string {
  const year = Math.floor(key / 12);
  const month = key % 12;
  const last = new Date(Date.UTC(year, month + 1, 0));
  return last.toISOString().slice(0, 10);
}

// Paid through after paying `months` on `paidOn`. A first payment, or one after a lapse, covers the
// month it was paid in onward; a payment while paid up extends from the current paid-through date.
export function nextPaidThrough(paidThrough: string | null, paidOn: string, months: number): string {
  const fromPaidOn = monthKey(paidOn) - 1;
  const base = paidThrough ? Math.max(monthKey(paidThrough), fromPaidOn) : fromPaidOn;
  return endOfMonthKey(base + months);
}

export type MembershipState = "PENDING_PAYMENT" | "ACTIVE" | "LAPSED" | "CANCELLED";

export function membershipState(m: { paidThrough: string | null; cancelledAt: Date | null }, today: string): MembershipState {
  if (m.cancelledAt) return "CANCELLED";
  if (!m.paidThrough) return "PENDING_PAYMENT";
  return m.paidThrough >= today ? "ACTIVE" : "LAPSED";
}

// Prisma returns a DATE column as UTC midnight.
export const ymd = (d: Date | null): string | null => (d ? d.toISOString().slice(0, 10) : null);
const dateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);

// ---------------------------------------------------------------------------------------------
// The service.

export type Decision = "ACCEPT" | "DECLINE";
type Actor = Pick<AdminUser, "id" | "name">;

export type DecideResult =
  | { ok: true; status: "ACCEPTED" | "DECLINED"; membershipId: string | null }
  | { ok: false; error: "NOT_FOUND" | "ALREADY_DECIDED" | "ALREADY_MEMBER" | "INVALID" };
export type WithdrawResult = { ok: true } | { ok: false; error: "NOTHING_TO_WITHDRAW" };
export type PaymentResult =
  | { ok: true; paidThrough: string; amountIdr: number }
  | { ok: false; error: "NOT_FOUND" | "CANCELLED" | "INVALID" };
export type CancelResult = { ok: true } | { ok: false; error: "NOT_FOUND" | "ALREADY_CANCELLED" | "INVALID" };

export type AccountView =
  | { kind: "FORM"; lastStatus: "DECLINED" | "WITHDRAWN" | "CANCELLED" | null }
  | { kind: "SUBMITTED"; applicationId: string; submittedOn: string }
  | { kind: "MEMBER"; state: Exclude<MembershipState, "CANCELLED">; paidThrough: string | null };

export interface MembershipLifecycle {
  decide(actor: Actor, applicationId: string, decision: Decision, note?: string): Promise<DecideResult>;
  withdraw(account: Pick<AdminUser, "id" | "name">): Promise<WithdrawResult>;
  recordPayment(actor: Actor, membershipId: string, input: { months: number; paidOn: string; reference: string }): Promise<PaymentResult>;
  cancel(actor: Actor, membershipId: string, note?: string): Promise<CancelResult>;
  accountView(accountId: string): Promise<AccountView>;
  isActiveCSuiteMember(accountId: string): Promise<boolean>;
  // Erases phone and message on DECLINED and WITHDRAWN applications decided more than 12 months
  // ago, at most `limit` at a time. Returns how many were erased.
  redactExpired(limit?: number): Promise<number>;
}

export const NOTE_MAX = 1000;
export const REFERENCE_MAX = 120;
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
  priceLabel: (priceIdr: number) => string;
  now?: () => Date;
}): MembershipLifecycle {
  const { prisma, mailer, priceLabel } = deps;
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
      let app: { accountEmail: string; accountName: string; planCode: string; priceIdr: number } | null = null;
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
                planCode: row.planCode,
                priceIdr: row.priceIdr,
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
      const decided = app as { accountEmail: string; accountName: string; planCode: string; priceIdr: number } | null;
      if (decided) {
        const mail = await mailer.sendMembershipDecision({
          to: decided.accountEmail,
          name: decided.accountName,
          decision: status,
          planName: C_SUITE_NAMES.membership,
          priceLabel: priceLabel(decided.priceIdr),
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

    async recordPayment(actor, membershipId, input) {
      const reference = input.reference.trim();
      if (
        !Number.isInteger(input.months) ||
        input.months < 1 ||
        input.months > 12 ||
        !isCalendarDate(input.paidOn) ||
        [...reference].length < 1 ||
        [...reference].length > REFERENCE_MAX
      ) {
        return { ok: false, error: "INVALID" };
      }
      const at = now();
      return prisma.$transaction(async (tx) => {
        // Locks the membership row, so two payments recorded at once extend it in turn.
        const rows = await tx.$queryRaw<{ paid_through: string | null; cancelled: boolean; price_idr: number }[]>`
          SELECT "paid_through"::text AS "paid_through", ("cancelled_at" IS NOT NULL) AS "cancelled", "price_idr"
          FROM "membership" WHERE "id" = CAST(${membershipId} AS uuid) FOR UPDATE`;
        const m = rows[0];
        if (!m) return { ok: false as const, error: "NOT_FOUND" as const };
        if (m.cancelled) return { ok: false as const, error: "CANCELLED" as const };

        const paidThrough = nextPaidThrough(m.paid_through, input.paidOn, input.months);
        const unit = Number(m.price_idr);
        const amountIdr = input.months * unit;
        await tx.membership.update({ where: { id: membershipId }, data: { paidThrough: dateOnly(paidThrough) } });
        await tx.membershipPayment.create({
          data: {
            membershipId,
            months: input.months,
            unitPriceIdr: unit,
            amountIdr,
            paidOn: dateOnly(input.paidOn),
            reference,
            recordedAt: at,
            recordedByAccountId: actor.id,
            recordedByName: actor.name,
          },
        });
        await tx.auditEvent.create({
          data: {
            id: randomUUID(),
            at,
            actorAccountId: actor.id,
            actorName: actor.name,
            action: "PAYMENT",
            membershipId,
            detail: `${input.months} month(s), IDR ${amountIdr}, paid ${input.paidOn}, ref ${reference}; paid through ${paidThrough}`,
          },
        });
        return { ok: true as const, paidThrough, amountIdr };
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
      if (membership) {
        const state = membershipState({ paidThrough: ymd(membership.paidThrough), cancelledAt: null }, todayJakarta(now()));
        return { kind: "MEMBER", state: state as Exclude<MembershipState, "CANCELLED">, paidThrough: ymd(membership.paidThrough) };
      }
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
      const membership = await liveMembership(accountId);
      return !!membership && membershipState({ paidThrough: ymd(membership.paidThrough), cancelledAt: null }, todayJakarta(now())) === "ACTIVE";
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
