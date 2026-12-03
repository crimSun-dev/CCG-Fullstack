-- Who can join, widened by the owner on 3 Dec 2026: the C-suite officers COO, CFO, CIO, CMO and CTO
-- may apply, besides a CEO, a business owner or a general manager. src/content/c-suite-membership-copy.ts
-- lists the same values; change both in one commit. Existing rows all hold CEO, OWNER or GM, so the
-- wider check accepts them.
ALTER TABLE "membership_application" DROP CONSTRAINT "membership_application_position";
ALTER TABLE "membership_application" ADD CONSTRAINT "membership_application_position"
  CHECK ("position" IN ('CEO', 'COO', 'CFO', 'CIO', 'CMO', 'CTO', 'OWNER', 'GM'));
