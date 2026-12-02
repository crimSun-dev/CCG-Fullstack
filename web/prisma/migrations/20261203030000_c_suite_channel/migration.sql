-- The golf section is C-Suite Business Coaching & Golf (rename-gg8-to-c-suite-coaching-golf, design
-- D6). Forward-only; rollback is the Neon branch taken before deploy. One multi-statement query, so
-- one transaction. It names the section's former values in order to convert them, so it is on the
-- brand guard's allowlist with the migrations before it.

-- 1. Enquiries: the C-Suite channel and interests. Rows stored under the former names convert, and
-- the rule that a C-Suite interest goes only with the C-Suite channel is kept.
-- src/lib/publish-gate.ts (PUBLIC_PROGRAM_CODES, C_SUITE_INTEREST_CODES) and src/lib/mailer.ts
-- (LeadChannel) list the same values; change them in one commit.
ALTER TABLE "lead" DROP CONSTRAINT "lead_channel_interest";
ALTER TABLE "lead" DROP CONSTRAINT "lead_interest";
ALTER TABLE "lead" DROP CONSTRAINT "lead_channel";

UPDATE "lead" SET "channel" = 'C_SUITE' WHERE "channel" = 'GG8';
UPDATE "lead" SET "interest" = 'c-suite-' || substr("interest", length('gg8-') + 1) WHERE "interest" LIKE 'gg8-%';

ALTER TABLE "lead" ADD CONSTRAINT "lead_channel"
  CHECK ("channel" IN ('CCG', 'C_SUITE'));
ALTER TABLE "lead" ADD CONSTRAINT "lead_interest"
  CHECK ("interest" IN ('leadership-advisory', 'group-coaching', 'premium-coaching', 'general',
                        'c-suite-event', 'c-suite-partnership', 'c-suite-general'));
ALTER TABLE "lead" ADD CONSTRAINT "lead_channel_interest"
  CHECK (("channel" = 'C_SUITE') = ("interest" LIKE 'c-suite-%'));

-- 2. Rate-limit buckets for the membership application and withdrawal. A counter's key is a salted
-- hash that includes its bucket name, so old counters cannot carry over; each covers a 10-minute
-- window, so they are deleted. src/lib/rate-limit.ts RATE_LIMITS lists the same buckets
-- (tests/unit/rate-limit-math.test.ts compares them with the newest bucket check); change both in
-- one commit.
ALTER TABLE "rate_limit_counter" DROP CONSTRAINT "rate_limit_counter_bucket";
DELETE FROM "rate_limit_counter" WHERE "bucket" IN ('gg8.apply.account', 'gg8.withdraw.account');
ALTER TABLE "rate_limit_counter" ADD CONSTRAINT "rate_limit_counter_bucket"
  CHECK ("bucket" IN (
    'login.email', 'login.ip', 'register.ip', 'reset.request.ip', 'reset.request.email',
    'reset.verify.ip', 'email-change.account', 'google.start.ip', 'lead.ip',
    'c-suite.apply.account', 'c-suite.withdraw.account'
  ));
