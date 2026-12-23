-- Data only (owner, 23 Dec 2026): CK Song's title, and a description for Erry Sunarli drawn from his own
-- site, https://www.errysunarli.com/. Only the seeded title and an empty description are replaced, so
-- wording edited at /admin is never overwritten and a rerun changes nothing. The same text is in seed.ts.
UPDATE "person" SET "role" = 'Head of Coach'
WHERE "name" = 'CK Song' AND "role" = 'CCG Founder';
UPDATE "person" SET "bio" = 'Erry Sunarli leads CCG in Indonesia. He studied International Relations at Universitas Gadjah Mada and was named among SWA magazine''s Top 10 Indonesia Future Business Leaders in 2012. In 2013 the company he led was recognized as a Best of the Best Corporate Transformation Company. He speaks at events, is a guest lecturer at universities, and wrote Recipe of Life.'
WHERE "name" = 'Erry Sunarli' AND "bio" = '';
