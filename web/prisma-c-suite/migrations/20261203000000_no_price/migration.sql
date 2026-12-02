-- C-Suite Business Coaching & Golf: no price and no payments (rename-gg8-to-c-suite-coaching-golf,
-- design D5). Forward-only; rollback is the Neon branch taken before deploy. Prisma sends this file
-- as one multi-statement query, which Postgres runs as a single transaction: either all of it
-- applies or none does.
--
-- This migration must name the section's former objects in order to rename them, so it is on the
-- brand guard's allowlist with the two migrations before it.

-- 1. Hand-recorded payments go.
DROP TABLE "membership_payment";

-- 2. A membership is active until cancelled: no plan, price or paid-through date.
ALTER TABLE "membership" DROP CONSTRAINT "membership_plan";
ALTER TABLE "membership" DROP COLUMN "plan_code";
ALTER TABLE "membership" DROP COLUMN "price_idr";
ALTER TABLE "membership" DROP COLUMN "paid_through";

-- 3. An application stores no plan or price.
ALTER TABLE "membership_application" DROP CONSTRAINT "membership_application_plan";
ALTER TABLE "membership_application" DROP COLUMN "plan_code";
ALTER TABLE "membership_application" DROP COLUMN "price_idr";

-- 4. The plans table, its append-only trigger and that trigger's function go.
DROP TRIGGER "membership_plan_append_only" ON "membership_plan";
DROP TABLE "membership_plan";
DROP FUNCTION "membership_plan_append_only"();

-- 5. The audit trail takes the section's name. Its rows are kept, it stays append-only (the new
-- trigger is in place before this transaction commits), and its action check still allows PAYMENT
-- so that history written before payments were removed stays valid. No code writes PAYMENT again.
ALTER TABLE "gg8_audit_event" RENAME TO "c_suite_audit_event";
ALTER TABLE "c_suite_audit_event" RENAME CONSTRAINT "gg8_audit_event_pkey" TO "c_suite_audit_event_pkey";
ALTER TABLE "c_suite_audit_event" RENAME CONSTRAINT "gg8_audit_event_action" TO "c_suite_audit_event_action";
ALTER TABLE "c_suite_audit_event" RENAME CONSTRAINT "gg8_audit_event_detail" TO "c_suite_audit_event_detail";
ALTER INDEX "gg8_audit_event_at_idx" RENAME TO "c_suite_audit_event_at_idx";
-- Postgres 18 also names each NOT NULL constraint after the table; rename whichever exist.
DO $$
DECLARE c record;
BEGIN
  FOR c IN SELECT conname FROM pg_constraint
           WHERE conrelid = '"c_suite_audit_event"'::regclass AND conname LIKE 'gg8\_audit\_event\_%'
  LOOP
    EXECUTE format('ALTER TABLE "c_suite_audit_event" RENAME CONSTRAINT %I TO %I',
                   c.conname, 'c_suite_audit_event_' || substr(c.conname, length('gg8_audit_event_') + 1));
  END LOOP;
END $$;

CREATE FUNCTION "c_suite_audit_append_only"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'c_suite_audit_event is append-only';
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER "gg8_audit_append_only" ON "c_suite_audit_event";
CREATE TRIGGER "c_suite_audit_append_only" BEFORE UPDATE OR DELETE ON "c_suite_audit_event"
  FOR EACH ROW EXECUTE FUNCTION "c_suite_audit_append_only"();
DROP FUNCTION "gg8_audit_append_only"();

-- Untouched: the partial unique indexes membership_application_one_open (one SUBMITTED application
-- per account) and membership_one_live (one membership that isn't cancelled per account), and every
-- other check on the two tables.
