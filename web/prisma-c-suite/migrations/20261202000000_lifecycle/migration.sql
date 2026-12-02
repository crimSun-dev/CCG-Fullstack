-- GG8 membership lifecycle: plans, decisions, memberships, hand-recorded payments, an append-only
-- audit trail and retention erasure. Expand-only: the server still running during a deploy inserts
-- SUBMITTED rows at ('gg8-monthly', 5000000) with a phone and no decision, which every new
-- constraint below accepts, and it never reads the new tables.

-- 1. Plans: append-only. A new price is a new row; nothing is edited or deleted.
CREATE TABLE "membership_plan" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price_idr" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'IDR',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_plan_pkey" PRIMARY KEY ("code"),
    CONSTRAINT "membership_plan_price_positive" CHECK ("price_idr" > 0)
);
CREATE UNIQUE INDEX "membership_plan_code_price_idr_key" ON "membership_plan"("code", "price_idr");

INSERT INTO "membership_plan" ("code", "name", "price_idr")
VALUES ('gg8-monthly', 'Grand Golf Business Training Club Membership', 5000000);

CREATE FUNCTION "membership_plan_append_only"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'membership_plan is append-only: add a new plan instead of changing or deleting one';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "membership_plan_append_only" BEFORE UPDATE OR DELETE ON "membership_plan"
  FOR EACH ROW EXECUTE FUNCTION "membership_plan_append_only"();

-- 2. Applications reference a plan at its price, instead of a CHECK pinning one pair.
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_plan"
  FOREIGN KEY ("plan_code", "price_idr") REFERENCES "membership_plan"("code", "price_idr")
  ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "membership_application" DROP CONSTRAINT "membership_plan_price";

-- 3. Statuses and decisions.
ALTER TABLE "membership_application" DROP CONSTRAINT "membership_application_status";
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_status"
  CHECK ("status" IN ('SUBMITTED', 'ACCEPTED', 'DECLINED', 'WITHDRAWN'));
ALTER TABLE "membership_application" ADD COLUMN "decided_at" TIMESTAMP(3);
ALTER TABLE "membership_application" ADD COLUMN "decided_by_account_id" UUID;
ALTER TABLE "membership_application" ADD COLUMN "decided_by_name" TEXT;
ALTER TABLE "membership_application" ADD COLUMN "decision_note" TEXT;
ALTER TABLE "membership_application" ADD COLUMN "decision_email_status" TEXT;
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_decision_note"
  CHECK ("decision_note" IS NULL OR char_length("decision_note") <= 1000);
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_decision_email_status"
  CHECK ("decision_email_status" IS NULL OR "decision_email_status" IN ('PENDING', 'SENT', 'FAILED'));
-- Decided exactly when no longer SUBMITTED.
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_decided"
  CHECK (("status" = 'SUBMITTED') = ("decided_at" IS NULL));
-- A staff decider only on an accept or decline; a withdrawal records the time but no decider.
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_decider"
  CHECK ("decided_by_account_id" IS NULL OR "status" IN ('ACCEPTED', 'DECLINED'));

-- 4. Retention erasure: phone and message go, the time is recorded.
ALTER TABLE "membership_application" ADD COLUMN "redacted_at" TIMESTAMP(3);
ALTER TABLE "membership_application" ALTER COLUMN "phone" DROP NOT NULL;
ALTER TABLE "membership_application" DROP CONSTRAINT "membership_application_phone";
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_phone"
  CHECK ("phone" IS NULL OR char_length("phone") BETWEEN 1 AND 40);
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_redacted"
  CHECK (("redacted_at" IS NULL) = ("phone" IS NOT NULL));
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_redacted_status"
  CHECK ("redacted_at" IS NULL OR "status" IN ('DECLINED', 'WITHDRAWN'));

-- 5. Memberships: created on acceptance; at most one that isn't cancelled per account.
CREATE TABLE "membership" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "account_name" TEXT NOT NULL,
    "account_email" TEXT NOT NULL,
    "application_id" UUID NOT NULL,
    "plan_code" TEXT NOT NULL,
    "price_idr" INTEGER NOT NULL,
    "accepted_at" TIMESTAMP(3) NOT NULL,
    "paid_through" DATE,
    "cancelled_at" TIMESTAMP(3),
    "cancelled_by_account_id" UUID,
    "cancelled_by_name" TEXT,
    "cancel_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "membership_cancel_note" CHECK ("cancel_note" IS NULL OR char_length("cancel_note") <= 1000)
);
CREATE UNIQUE INDEX "membership_application_id_key" ON "membership"("application_id");
ALTER TABLE "membership" ADD CONSTRAINT "membership_application_id_fkey"
  FOREIGN KEY ("application_id") REFERENCES "membership_application"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "membership" ADD CONSTRAINT "membership_plan"
  FOREIGN KEY ("plan_code", "price_idr") REFERENCES "membership_plan"("code", "price_idr")
  ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE UNIQUE INDEX "membership_one_live" ON "membership"("account_id") WHERE "cancelled_at" IS NULL;

-- 6. Payments taken by hand. Amount = months × unit price; the service sets the unit price to the
-- membership's own price.
CREATE TABLE "membership_payment" (
    "id" UUID NOT NULL,
    "membership_id" UUID NOT NULL,
    "months" INTEGER NOT NULL,
    "unit_price_idr" INTEGER NOT NULL,
    "amount_idr" INTEGER NOT NULL,
    "paid_on" DATE NOT NULL,
    "reference" TEXT NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recorded_by_account_id" UUID NOT NULL,
    "recorded_by_name" TEXT NOT NULL,

    CONSTRAINT "membership_payment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "membership_payment_months" CHECK ("months" BETWEEN 1 AND 12),
    CONSTRAINT "membership_payment_amount" CHECK ("amount_idr" = "months" * "unit_price_idr"),
    CONSTRAINT "membership_payment_reference" CHECK (char_length("reference") BETWEEN 1 AND 120)
);
ALTER TABLE "membership_payment" ADD CONSTRAINT "membership_payment_membership_id_fkey"
  FOREIGN KEY ("membership_id") REFERENCES "membership"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- 7. The audit trail: append-only, no phone numbers or messages.
CREATE TABLE "gg8_audit_event" (
    "id" UUID NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actor_account_id" UUID,
    "actor_name" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "application_id" UUID,
    "membership_id" UUID,
    "detail" TEXT,

    CONSTRAINT "gg8_audit_event_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "gg8_audit_event_action"
      CHECK ("action" IN ('APPLY', 'WITHDRAW', 'ACCEPT', 'DECLINE', 'PAYMENT', 'CANCEL', 'REDACT')),
    CONSTRAINT "gg8_audit_event_detail" CHECK ("detail" IS NULL OR char_length("detail") <= 500)
);

CREATE FUNCTION "gg8_audit_append_only"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'gg8_audit_event is append-only';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "gg8_audit_append_only" BEFORE UPDATE OR DELETE ON "gg8_audit_event"
  FOR EACH ROW EXECUTE FUNCTION "gg8_audit_append_only"();

-- 8. Indexes.
CREATE INDEX "membership_application_status_created_at_idx" ON "membership_application"("status", "created_at");
CREATE INDEX "membership_account_id_idx" ON "membership"("account_id");
CREATE INDEX "membership_payment_membership_id_idx" ON "membership_payment"("membership_id");
CREATE INDEX "gg8_audit_event_at_idx" ON "gg8_audit_event"("at");
