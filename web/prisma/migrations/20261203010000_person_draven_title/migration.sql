-- Data only: one title for Draven Chen (owner's decision, 3 Dec 2026); the full list of titles stays
-- on his portfolio. Only the wording 20261203000000_person_draven_chen inserted is replaced, so a
-- role edited at /admin is never overwritten and a rerun changes nothing.
UPDATE "person" SET "role" = 'Lead Developer'
WHERE "name" = 'Draven Chen'
  AND "role" = 'Lead / Senior Developer · Software & Technology Engineer · Web Full Stack Engineer';
