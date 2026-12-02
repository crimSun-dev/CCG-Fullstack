import { createAccountService, type AccountService } from "./account-service";
import { createAvatarStore, type AvatarStore } from "./avatar";
import { createContentRepository } from "./content-repository";
import { db } from "./db";
import { env } from "./env";
import { cSuiteAvailability, type CSuiteAvailability } from "./c-suite-availability";
import { cSuiteDb } from "./c-suite-db";
import { createGoogleOidc, googleConfig, type GoogleOidc } from "./google-oidc";
import { createLeadService, type LeadService } from "./lead-service";
import { createLogMailer, createResendMailer, type Mailer } from "./mailer";
import { createMembershipLifecycle, type MembershipLifecycle } from "./membership-lifecycle";
import { createMembershipService, cSuitePriceLabel, type MembershipService } from "./membership-service";
import { createRateLimiter, type RateLimiter } from "./rate-limit";
import { createSessionService, type SessionService } from "./session-service";

// Composition root for request handlers. Tests build services directly with their own deps.

export function mailer(): Mailer {
  const e = env();
  return e.RESEND_API_KEY
    ? createResendMailer({ apiKey: e.RESEND_API_KEY, from: e.LEAD_FROM_EMAIL, to: e.LEAD_TO_EMAIL })
    : createLogMailer(e.LEAD_TO_EMAIL);
}

export function leadService(): LeadService {
  return createLeadService({ prisma: db(), mailer: mailer(), limiter: rateLimiter() });
}

// The GG8 section's services, built only when its database is OPEN (src/lib/c-suite-availability.ts):
// configured, reachable and on this build's migrations. Otherwise `status` says why, and GG8 pages
// answer "not open right now" (503 for endpoints). CCG code never calls this.
export type CSuiteServices =
  | { status: "OPEN"; membership: MembershipService; lifecycle: MembershipLifecycle }
  | { status: Exclude<CSuiteAvailability, "OPEN"> };

export async function cSuiteServices(): Promise<CSuiteServices> {
  const status = await cSuiteAvailability();
  const prisma = cSuiteDb();
  if (status !== "OPEN" || !prisma) return { status: status === "OPEN" ? "NOT_CONFIGURED" : status };
  return {
    status,
    membership: createMembershipService({ prisma, mailer: mailer(), limiter: rateLimiter() }),
    lifecycle: createMembershipLifecycle({ prisma, mailer: mailer(), priceLabel: cSuitePriceLabel }),
  };
}


// The shared limiter (CCG database). LEAD_IP_SALT is the general hashing salt; it keeps its name so
// Hostinger's environment needs no change.
export function rateLimiter(): RateLimiter {
  return createRateLimiter({ prisma: db(), salt: env().LEAD_IP_SALT });
}

export function sessionService(): SessionService {
  return createSessionService(db(), rateLimiter());
}

export function accountService(): AccountService {
  return createAccountService({ prisma: db(), mailer: mailer() });
}

export function avatarStore(): AvatarStore {
  return createAvatarStore(db());
}

// Null when GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is unset. Callers show Google as unavailable.
export function googleOidc(): GoogleOidc | null {
  const config = googleConfig(env());
  return config ? createGoogleOidc(config) : null;
}

// Uncached repository, for admin screens that must show the row as it is now.
export function liveContent() {
  return createContentRepository(db());
}
