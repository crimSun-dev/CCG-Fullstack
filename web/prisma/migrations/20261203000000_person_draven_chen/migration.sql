-- Data only, no schema change: add Draven Chen to the management team on databases that are already
-- populated. scripts/seed-if-empty.ts never reruns there, so the seed alone would not reach
-- production. Idempotent: running it again changes nothing. `person.id` has no database default
-- (Prisma supplies the uuid), so gen_random_uuid() does here; it is built in from PostgreSQL 13
-- (Neon runs 18.7, checked 2 Dec 2026).
INSERT INTO "person" ("id", "name", "role", "bio", "sort_order", "is_founder")
SELECT gen_random_uuid(), 'Draven Chen',
       'Lead / Senior Developer · Software & Technology Engineer · Web Full Stack Engineer', '', 4, false
WHERE NOT EXISTS (SELECT 1 FROM "person" WHERE "name" = 'Draven Chen');
