import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import type { LeadChannel, Mailer } from "./mailer";
import { RATE_LIMITS, type RateLimiter } from "./rate-limit";
import { isCSuiteInterest, isPublicPath, type CSuiteInterest, type ProgramCode } from "./publish-gate";
import type { AdminUser } from "./session-service";

export type LeadInterest = ProgramCode | "general";

export type LeadInput = {
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  interest: LeadInterest;
  message?: string;
  consent: true;
  companyWebsite?: string;
};

// A C-Suite enquiry carries no name or email: both come from the signed-in account.
export type CSuiteLeadInput = {
  phone?: string;
  organization?: string;
  interest: CSuiteInterest;
  message?: string;
  consent: true;
  companyWebsite?: string;
};

export type RequestMeta = { ip: string; userAgent: string | null };

export type LeadReceipt =
  | { ok: true; id: string }
  | { ok: false; error: "RATE_LIMITED" | "INVALID" | "NO_CONSENT" };

export interface LeadService {
  // The public CCG form (/contact, /api/v1/leads). Every lead it stores is channel CCG.
  submit(input: unknown, meta: RequestMeta): Promise<LeadReceipt>;
  // The members-only C-Suite form (/c-suite/contact, /c-suite/enquiries). `account` is the signed-in
  // sender. Stored in CCG's lead table with channel C_SUITE, so staff read both on /admin.
  submitCSuite(input: unknown, meta: RequestMeta, account: AdminUser): Promise<LeadReceipt>;
}

// The enquiry limit, from the shared limiter's table. The route uses the window for Retry-After.
export const RATE_LIMIT_WINDOW_MS = RATE_LIMITS["lead.ip"].windowMs;
export const RATE_LIMIT_MAX_ATTEMPTS = RATE_LIMITS["lead.ip"].max;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const codePointLength = (s: string) => [...s].length;

const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .refine((s) => codePointLength(s) >= 1 && codePointLength(s) <= 120),
  email: z
    .string()
    .trim()
    .max(320)
    .regex(/^[^@\s]+@[^@\s]+$/),
  phone: optionalText(40),
  organization: optionalText(200),
  // The gate is the only source of interest codes; "general" is the one extra value.
  interest: z.string().refine((v): v is LeadInterest => v === "general" || isPublicPath(v)),
  message: optionalText(2000),
});

// Same field limits, no name or email (unknown keys, including a submitted name/email, are dropped).
const cSuiteSchema = z.object({
  phone: optionalText(40),
  organization: optionalText(200),
  interest: z.string().refine((v): v is CSuiteInterest => isCSuiteInterest(v)),
  message: optionalText(2000),
});

type ParsedLead = z.infer<typeof leadSchema>;
type ParsedCSuiteLead = z.infer<typeof cSuiteSchema>;

type Verdict<T> =
  | { kind: "honeypot" }
  | { kind: "no_consent" }
  | { kind: "invalid" }
  | { kind: "ok"; lead: T };

// Honeypot, then consent, then the schema. Pure: no query runs before the input has a verdict.
function judge<T>(input: unknown, schema: z.ZodType<T>): Verdict<T> {
  if (typeof input !== "object" || input === null) return { kind: "invalid" };
  const raw = input as Record<string, unknown>;
  if (typeof raw.companyWebsite === "string" && raw.companyWebsite.trim() !== "") return { kind: "honeypot" };
  if (raw.consent !== true) return { kind: "no_consent" };
  const parsed = schema.safeParse(raw);
  return parsed.success ? { kind: "ok", lead: parsed.data } : { kind: "invalid" };
}

export function judgeLeadInput(input: unknown): Verdict<ParsedLead> {
  return judge(input, leadSchema);
}

export function judgeCSuiteInput(input: unknown): Verdict<ParsedCSuiteLead> {
  return judge(input, cSuiteSchema);
}

export function hashIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

// The row a verdict becomes. Channel and interest always agree (the lead_channel_interest CHECK).
type LeadRow = {
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  interest: string;
  message: string | null;
  channel: LeadChannel;
  accountId: string | null;
};

export function createLeadService(deps: { prisma: PrismaClient; mailer: Mailer; limiter: RateLimiter }): LeadService {
  const { prisma, mailer, limiter } = deps;

  // One pipeline for both channels: the same per-address limit (CCG and C-Suite posts count
  // together), the same transaction, the same notice email.
  async function record<T>(verdict: Verdict<T>, meta: RequestMeta, toRow: (lead: T) => LeadRow): Promise<LeadReceipt> {
    // Every post counts toward the limit (5 per client address per 10 minutes), valid or not,
    // before anything is stored. The count lives in the shared limiter; lead_attempt is no longer
    // written. The email call stays outside the transaction (TDD 5.3).
    const limit = await limiter.hit("lead.ip", meta.ip);
    const outcome = !limit.allowed
      ? { kind: "rate_limited" as const }
      : verdict.kind !== "ok"
        ? verdict
        : await prisma.$transaction(async (tx) => {
            const row = await tx.lead.create({
              data: { ...toRow(verdict.lead), consentAt: new Date(), emailStatus: "PENDING" },
            });
            return { kind: "saved" as const, row };
          });

    switch (outcome.kind) {
      case "rate_limited":
        return { ok: false, error: "RATE_LIMITED" };
      case "no_consent":
        return { ok: false, error: "NO_CONSENT" };
      case "invalid":
        return { ok: false, error: "INVALID" };
      case "honeypot":
        // Indistinguishable from a real receipt, so a naive bot learns nothing. Nothing is stored.
        return { ok: true, id: randomUUID() };
      case "saved": {
        const { row } = outcome;
        const mail = await mailer.sendLeadNotice({
          id: row.id,
          name: row.name,
          email: row.email,
          interest: row.interest,
          message: row.message,
          channel: row.channel as LeadChannel,
        });
        if (mail.status === "FAILED") console.warn(`[lead] email failed for ${row.id}: ${mail.reason}`);
        await prisma.lead.update({ where: { id: row.id }, data: { emailStatus: mail.status } });
        return { ok: true, id: row.id };
      }
    }
  }

  return {
    submit(input, meta) {
      return record(judgeLeadInput(input), meta, (lead) => ({
        name: lead.name,
        email: lead.email,
        phone: lead.phone ?? null,
        organization: lead.organization ?? null,
        interest: lead.interest,
        message: lead.message ?? null,
        channel: "CCG",
        accountId: null,
      }));
    },

    submitCSuite(input, meta, account) {
      return record(judgeCSuiteInput(input), meta, (lead) => ({
        // The account's current name and email, never what the form sent.
        name: account.name,
        email: account.email,
        phone: lead.phone ?? null,
        organization: lead.organization ?? null,
        interest: lead.interest,
        message: lead.message ?? null,
        channel: "C_SUITE",
        accountId: account.id,
      }));
    },
  };
}
