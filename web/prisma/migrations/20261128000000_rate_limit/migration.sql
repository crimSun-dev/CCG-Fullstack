-- One shared limiter for every public and account write (src/lib/rate-limit.ts). One row per
-- bucket, hashed key and window; the count is incremented in place. key_hash is a salted one-way
-- hash of the client address, email or account id: no raw value is ever stored.

-- CreateTable
CREATE TABLE "rate_limit_counter" (
    "bucket" TEXT NOT NULL,
    "key_hash" TEXT NOT NULL,
    "window_start" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "rate_limit_counter_pkey" PRIMARY KEY ("bucket","key_hash","window_start")
);

-- CreateIndex
CREATE INDEX "rate_limit_counter_window_start_idx" ON "rate_limit_counter"("window_start");

-- src/lib/rate-limit.ts RATE_LIMITS lists the same buckets (tests/unit/rate-limit-buckets.test.ts
-- compares them); change both in one commit.
ALTER TABLE "rate_limit_counter" ADD CONSTRAINT "rate_limit_counter_bucket"
  CHECK ("bucket" IN (
    'login.email', 'login.ip', 'register.ip', 'reset.request.ip', 'reset.request.email',
    'reset.verify.ip', 'email-change.account', 'google.start.ip', 'lead.ip',
    'gg8.apply.account', 'gg8.withdraw.account'
  ));

ALTER TABLE "rate_limit_counter" ADD CONSTRAINT "rate_limit_counter_count" CHECK ("count" >= 0);
