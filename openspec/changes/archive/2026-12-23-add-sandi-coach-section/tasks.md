Builds and Playwright run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`, synced by file from `git status`, never `.env`). Never start `npm run dev`, `npm start` or `npm run demo` in this checkout. Stage by path. Commit messages have no `Co-Authored-By` trailer. Pushing `main-clean` deploys, so push only after 3.2.

## 1. Words and data

- [x] 1.1 Set Sandi's description in `seed.ts` and add the migration `20261223010000_person_sandi_bio` (design decision 5). Verify with a database test: an empty description is filled, a rerun changes nothing, an edited one stays, nobody else changes, and the result equals the seed.
  - *Notes (23 Dec 2026):* both tests of `person-sandi-migration.test.ts` pass; all database tests: 163 passed.
- [x] 1.2 Replace `COACH_ERRY` with the `COACHES` list in `deck-copy.ts` (design decision 1). Verify with a unit test: the order is Erry Sunarli then Sandi Benedicta, each name is a seeded person, each photograph id is a portrait of that person, and Sandi has no tagline.
  - *Notes (23 Dec 2026):* the new `team-media.test.ts` case passes.

## 2. The coach page

- [x] 2.1 Render the sections in `coach/page.tsx` from `COACHES`, and add `coach__photo--sandi` to `site.css` (design decisions 3 and 4). Verify `pnpm typecheck` passes and the markup of Erry's section is unchanged.
  - *Notes (23 Dec 2026):* typecheck exit 0; Erry's section renders the same elements, classes and photograph as before.
- [x] 2.2 Update the Playwright coach test for three people, and add checks for Sandi's section at 390, 1024 and 1440 px: role, description, no tagline element, no `mailto:` or `tel:`, no Pause, the photograph no wider than 392 px, photograph above words at 390, no sideways scroll. Check "Creation Director" and the description on `/team`. Verify they pass and `framing.spec.ts` passes unedited.
  - *Notes (23 Dec 2026):* the coach test passes at 390, 1024 and 1440, the team test passes, and `framing.spec.ts` passes unedited.
- [x] 2.3 Screenshot `/coach` and `/team` at 390, 1024 and 1440 px, before (from ajarin.org) and after, into `CRIMSUN_POOL/add-sandi-coach-section-review/`. Look at each: whole face, no pale box, no words over the face, Erry's section as before. Verify by noting what was seen here.
  - *Notes (23 Dec 2026):* 9 images before, 9 after (Home's team strip too). At 390, 1024 and 1440: whole face, no box from the white wall, no words over the face; CK Song's and Erry's sections as before; `/team` shows the description under Sandi's title. The step in the page background in the tall shots comes from the capture.
- [x] 2.4 Update `PRODUCT.md` (the coach page) and `DESIGN.md` (portraits). Verify neither still says `/coach` presents two people.
  - *Notes (23 Dec 2026):* both updated; neither says `/coach` presents two people.

## 3. Verify and release

- [x] 3.1 On the NTFS copy run the full gate: `pnpm typecheck`, the unit tests and the database tests side by side, then the build on the test database, then all Playwright projects in at most two streams, only one of which uses the test database. Verify 0 new failures and record the counts here.
  - *Notes (23 Dec 2026):* typecheck exit 0; unit 452 passed, 1 skipped, 1 failed (the known `lab-bridge` baseline: the NTFS copy has no `lab` folder); database 163 passed; the build passes.
    - Playwright, 554 tests in 7 projects, two streams: **512 passed, 41 skipped, 1 failed**. The failure, D-02 on desktop-webkit (browsing between Home and Team), was a 90 s navigation timeout; run alone three times it passed every time in about 20 s, and it passed in the other engines in the full run. Counted as a timing flake.
- [x] 3.2 Show the owner the after-screenshots and ask for the go-ahead to commit and push, including that Sandi is happy with the wording and the photograph. Verify by recording the answer here.
  - *Notes (23 Dec 2026):* shown the results, the screenshots' folder and the wording, and asked whether Sandi was happy with the text and photograph and whether to commit and push, the owner answered "push" (23 Dec 2026). The answer did not mention Sandi's own confirmation.
- [x] 3.3 Commit by path on `main-clean`, then push. Verify on https://ajarin.org that `/coach` shows the three people in order and `/team` shows Sandi's description.
  - *Notes (23 Dec 2026):* `32cffd7` was live 135 s after the check began. On ajarin.org `/coach` shows CK Song, Erry Sunarli, Sandi Benedicta, then the benefits; `/coach` and `/team` show Sandi's title and description, and Home shows the title. The live `/coach` screenshot at 1440 px matches the reviewed one.
