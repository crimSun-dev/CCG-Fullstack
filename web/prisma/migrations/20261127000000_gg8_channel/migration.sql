-- GG8 Training Club enquiries are leads with a channel. Existing rows read CCG through the default.
-- A GG8 enquiry links the account that sent it; deleting that account keeps the enquiry.

ALTER TABLE "lead" ADD COLUMN "channel" TEXT NOT NULL DEFAULT 'CCG';
ALTER TABLE "lead" ADD COLUMN "account_id" UUID;

-- AddForeignKey
ALTER TABLE "lead" ADD CONSTRAINT "lead_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "admin_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "lead" ADD CONSTRAINT "lead_channel"
  CHECK ("channel" IN ('CCG', 'GG8'));

-- src/lib/publish-gate.ts lists the same interest codes (PUBLIC_PROGRAM_CODES, GG8_INTEREST_CODES);
-- change both in one commit.
ALTER TABLE "lead" DROP CONSTRAINT "lead_interest";
ALTER TABLE "lead" ADD CONSTRAINT "lead_interest"
  CHECK ("interest" IN ('leadership-advisory', 'group-coaching', 'premium-coaching', 'general',
                        'gg8-event', 'gg8-partnership', 'gg8-general'));

-- A GG8 interest only on the GG8 channel, and a CCG interest only on the CCG channel.
ALTER TABLE "lead" ADD CONSTRAINT "lead_channel_interest"
  CHECK (("channel" = 'GG8') = ("interest" LIKE 'gg8-%'));

-- CreateIndex
CREATE INDEX "lead_channel_created_at_idx" ON "lead"("channel", "created_at");
