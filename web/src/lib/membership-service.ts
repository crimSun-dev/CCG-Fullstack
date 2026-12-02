import { randomUUID } from "node:crypto";
import { z } from "zod";
import { C_SUITE_PLAN, isPosition, POSITIONS, type Position } from "@/content/c-suite-membership-copy";
import type { CSuitePrismaClient } from "./c-suite-db";
import type { Mailer } from "./mailer";
import { RATE_LIMITS, type RateLimiter } from "./rate-limit";
import type { AdminUser } from "./session-service";

// GG8 membership applications. They live only in the GG8 section's own database; this module
// never touches the CCG site's. The applicant is always the signed-in CCG account.

export type MembershipReceipt =
  | { ok: true; id: string }
  | { ok: false; error: "INVALID" | "NO_CONSENT" | "RATE_LIMITED" | "ALREADY_APPLIED" | "ALREADY_MEMBER" };

export interface MembershipService {
  submit(input: unknown, account: AdminUser): Promise<MembershipReceipt>;
  // The account's open application, if any (one SUBMITTED application per account).
  openApplication(accountId: string): Promise<{ id: string; createdAt: Date } | null>;
}

// "Rp 5.000.000 per month" for a stored monthly price, the listing's own format.
export function cSuitePriceLabel(priceIdr: number): string {
  return `Rp ${priceIdr.toLocaleString("id-ID")} per month`;
}

// The application limit, from the shared limiter's table. The route uses the window for Retry-After.
export const APPLY_WINDOW_MS = RATE_LIMITS["gg8.apply.account"].windowMs;
export const APPLY_MAX_ATTEMPTS = RATE_LIMITS["gg8.apply.account"].max;

const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((s) => [...s].length >= min && [...s].length <= max);

// Name and email are not fields: they come from the account. Unknown keys (a submitted name or
// email included) are dropped.
const membershipSchema = z.object({
  position: z.string().refine((v): v is Position => isPosition(v)),
  company: text(1, 200),
  phone: text(1, 40),
  message: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((v) => (v ? v : undefined)),
});

type ParsedApplication = z.infer<typeof membershipSchema>;

type Verdict =
  | { kind: "honeypot" }
  | { kind: "no_consent" }
  | { kind: "invalid" }
  | { kind: "ok"; application: ParsedApplication };

// Pure: honeypot, then consent, then the schema. No query runs before the input has a verdict.
export function judgeMembershipInput(input: unknown): Verdict {
  if (typeof input !== "object" || input === null) return { kind: "invalid" };
  const raw = input as Record<string, unknown>;
  if (typeof raw.companyWebsite === "string" && raw.companyWebsite.trim() !== "") return { kind: "honeypot" };
  if (raw.consent !== true) return { kind: "no_consent" };
  const parsed = membershipSchema.safeParse(raw);
  return parsed.success ? { kind: "ok", application: parsed.data } : { kind: "invalid" };
}

const POSITION_LABEL: Record<Position, string> = Object.fromEntries(POSITIONS.map((p) => [p.value, p.label])) as Record<
  Position,
  string
>;

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

export function createMembershipService(deps: { prisma: CSuitePrismaClient; mailer: Mailer; limiter: RateLimiter }): MembershipService {
  const { prisma, mailer, limiter } = deps;

  return {
    async submit(input, account) {
      // Every post counts toward the account's limit (5 per 10 minutes) before anything else:
      // invalid, duplicate and spam-trap posts included. The count lives in the shared limiter, so
      // a rolled-back insert can't drop it; membership_attempt is no longer written.
      const limit = await limiter.hit("gg8.apply.account", account.id);
      if (!limit.allowed) return { ok: false, error: "RATE_LIMITED" };
      const verdict = judgeMembershipInput(input);

      // The application and its APPLY audit event commit together; the email goes out after.
      let outcome:
        | { kind: "already" }
        | { kind: "member" }
        | Exclude<Verdict, { kind: "ok" }>
        | { kind: "saved"; row: { id: string; message: string | null; position: string; company: string; phone: string | null } };
      try {
        outcome = await prisma.$transaction(async (tx) => {
          if (verdict.kind !== "ok") return verdict;
          // A member (pending payment, active or lapsed) doesn't apply again until cancelled.
          if (await tx.membership.findFirst({ where: { accountId: account.id, cancelledAt: null }, select: { id: true } })) {
            return { kind: "member" as const };
          }

          const { application } = verdict;
          const row = await tx.membershipApplication.create({
            data: {
              accountId: account.id,
              accountName: account.name,
              accountEmail: account.email,
              position: application.position,
              company: application.company,
              phone: application.phone,
              message: application.message ?? null,
              planCode: C_SUITE_PLAN.code,
              priceIdr: C_SUITE_PLAN.priceIdr,
              consentAt: new Date(),
              status: "SUBMITTED",
              emailStatus: "PENDING",
            },
          });
          await tx.auditEvent.create({
            data: {
              id: randomUUID(),
              actorAccountId: account.id,
              actorName: account.name,
              action: "APPLY",
              applicationId: row.id,
            },
          });
          return { kind: "saved" as const, row };
        });
      } catch (err) {
        // The partial unique index decides: one open application per account.
        if (isUniqueViolation(err)) outcome = { kind: "already" };
        else throw err;
      }

      switch (outcome.kind) {
        case "member":
          return { ok: false, error: "ALREADY_MEMBER" };
        case "already":
          return { ok: false, error: "ALREADY_APPLIED" };
        case "no_consent":
          return { ok: false, error: "NO_CONSENT" };
        case "invalid":
          return { ok: false, error: "INVALID" };
        case "honeypot":
          // Indistinguishable from a real receipt. Nothing is stored and no email is sent.
          return { ok: true, id: randomUUID() };
        case "saved": {
          const { row } = outcome;
          const mail = await mailer.sendMembershipNotice({
            id: row.id,
            name: account.name,
            email: account.email,
            position: POSITION_LABEL[row.position as Position] ?? row.position,
            company: row.company,
            phone: row.phone ?? "",
            message: row.message,
            priceLabel: C_SUITE_PLAN.priceLabel,
          });
          if (mail.status === "FAILED") console.warn(`[membership] email failed for ${row.id}: ${mail.reason}`);
          await prisma.membershipApplication.update({ where: { id: row.id }, data: { emailStatus: mail.status } });
          return { ok: true, id: row.id };
        }
      }
    },

    async openApplication(accountId) {
      return prisma.membershipApplication.findFirst({
        where: { accountId, status: "SUBMITTED" },
        select: { id: true, createdAt: true },
      });
    },
  };
}
