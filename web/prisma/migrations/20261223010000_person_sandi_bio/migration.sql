-- Data only (owner, 23 Dec 2026): a description for Sandi Benedicta, for /coach and /team. Only an empty
-- one is filled, so wording edited at /admin is never overwritten and a rerun changes nothing. The same
-- text is in seed.ts.
UPDATE "person" SET "bio" = 'Sandi Benedicta is Creation Director at CK Coaching Group (CCG). Sandi is also one of its coaches.'
WHERE "name" = 'Sandi Benedicta' AND "bio" = '';
