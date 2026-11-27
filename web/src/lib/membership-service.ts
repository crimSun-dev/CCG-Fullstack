import { randomUUID } from "node:crypto";
import { z } from "zod";
import { GG8_PLAN, isPosition, POSITIONS, type Position } from "@/content/gg8-membership-copy";
import type { Gg8PrismaClient } from "./gg8-db";
import type { Mailer } from "./mailer";
import type { AdminUser } from "./session-service";

// GG8 membership applications. They live only in the GG8 section's own database; this module
// never touches the CCG site's. The applicant is always the signed-in CCG account.

export type MembershipReceipt =
  | { ok: true; id: string }
  | { ok: false; error: "INVALID" | "NO_CONSENT" | "RATE_LIMITED" | "ALREADY_APPLIED" };

export interface MembershipService {
  submit(input: unknown, account: AdminUser): Promise<MembershipReceipt>;
  // The account's open application, if any (one SUBMITTED application per account).
  openApplication(accountId: string): Promise<{ id: string; createdAt: Date } | null>;
}

export const APPLY_WINDOW_MS = 10 * 60 * 1000;
export const APPLY_MAX_ATTEMPTS = 5;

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

export function createMembershipService(deps: { prisma: Gg8PrismaClient; mailer: Mailer }): MembershipService {
  const { prisma, mailer } = deps;

  return {
    async submit(input, account) {
      const verdict = judgeMembershipInput(input);

      // Every post counts toward the account's limit, valid or not. The attempt and the
      // application commit together; the email goes out after (as LeadService does).
      let outcome:
        | { kind: "rate_limited" }
        | { kind: "already" }
        | Exclude<Verdict, { kind: "ok" }>
        | { kind: "saved"; row: { id: string; message: string | null; position: string; company: string; phone: string } };
      try {
        outcome = await prisma.$transaction(async (tx) => {
          await tx.membershipAttempt.create({ data: { accountId: account.id } });
          const recent = await tx.membershipAttempt.count({
            where: { accountId: account.id, createdAt: { gte: new Date(Date.now() - APPLY_WINDOW_MS) } },
          });
          if (recent > APPLY_MAX_ATTEMPTS) return { kind: "rate_limited" as const };
          if (verdict.kind !== "ok") return verdict;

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
              planCode: GG8_PLAN.code,
              priceIdr: GG8_PLAN.priceIdr,
              consentAt: new Date(),
              status: "SUBMITTED",
              emailStatus: "PENDING",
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
        case "rate_limited":
          return { ok: false, error: "RATE_LIMITED" };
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
            phone: row.phone,
            message: row.message,
            priceLabel: GG8_PLAN.priceLabel,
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
