-- The GG8 section's membership applications. Its own database: no table here references the CCG
-- site's. account_id is the applying CCG account, with a snapshot of its name and email.

-- CreateTable
CREATE TABLE "membership_application" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "account_name" TEXT NOT NULL,
    "account_email" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "message" TEXT,
    "plan_code" TEXT NOT NULL,
    "price_idr" INTEGER NOT NULL,
    "consent_at" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "email_status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "membership_attempt" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "membership_application_created_at_idx" ON "membership_application"("created_at");

-- CreateIndex
CREATE INDEX "membership_attempt_account_id_created_at_idx" ON "membership_attempt"("account_id", "created_at");

-- src/lib/membership-service.ts and src/content/gg8-membership-copy.ts list the same values;
-- change both in one commit.
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_position"
  CHECK ("position" IN ('CEO', 'OWNER', 'GM'));

ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_company"
  CHECK (char_length("company") BETWEEN 1 AND 200);

ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_phone"
  CHECK (char_length("phone") BETWEEN 1 AND 40);

ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_message"
  CHECK ("message" IS NULL OR char_length("message") <= 2000);

-- The one plan and its one price. The listed price and the stored price cannot drift apart.
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_plan_price"
  CHECK ("plan_code" = 'gg8-monthly' AND "price_idr" = 5000000);

ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_status"
  CHECK ("status" IN ('SUBMITTED'));

ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_email_status"
  CHECK ("email_status" IN ('PENDING', 'SENT', 'FAILED'));

-- One open application per account.
CREATE UNIQUE INDEX "membership_application_one_open" ON "membership_application"("account_id")
  WHERE "status" = 'SUBMITTED';
