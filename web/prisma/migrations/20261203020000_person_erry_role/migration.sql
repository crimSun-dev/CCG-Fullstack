-- Data only: Erry Sunarli's role, as CCG's management-team slide gives it (slide 29 of the 2026 deck).
-- Only an empty role is filled, so one set at /admin is never overwritten and a rerun changes nothing.
UPDATE "person" SET "role" = 'GM Indonesia'
WHERE "name" = 'Erry Sunarli' AND ("role" IS NULL OR "role" = '');
