Builds and Playwright run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`, synced by file from `git status`, never `.env`), whose supplied photographs are in `C:\Users\Draven Chen\src\Assets`. Vitest runs in place on `G:`. Never start `npm run dev`, `npm start` or `npm run demo` in this checkout. Stage by path. Commit messages have no `Co-Authored-By` trailer. Pushing `main-clean` deploys, so push only after 4.2.

## 1. Photographs

- [x] 1.1 Capture `/coach`, `/team` and Home's team strip at 390, 1024 and 1440 px. Verify the 9 images are in `CRIMSUN_POOL/add-erry-coach-section-review/before/`.
  - *Notes (23 Dec 2026):* 9 images, taken from the live site, ajarin.org, which is the state this change replaces.
- [x] 1.2 In `build-photos.py`, map the two new files to `p-erry` and `p-erry-coach`, record both as supplied on 2026-12-23, and publish portrait crops wider than 1088 px at 640 and 1088. Hold back `PEOPLE/ERRY.jpg` with its reason, and set both crops from design decisions 3 and 4. Verify `sources()` lists each id once and does not list `ERRY.jpg`, before any rebuild.
  - *Notes (23 Dec 2026):* `sources()` returned 43 ids, 43 distinct, with `p-erry` and `p-erry-coach` on the new files and no `ERRY.jpg`. The coach crop was widened later (3.3).
- [x] 1.3 In `photos.ts`, point `p-erry` at the new file with new alt text, add `COACH_PORTRAITS` with `p-erry-coach`, include it in `PHOTOS`, and match the width rule. The alt text describes the picture and names no place. Update the ledger, sidecar and contrast tests (design, Risks). Verify these tests fail only for files not built yet.
  - *Notes (23 Dec 2026):* before the rebuild only the 4 sidecar tests that need the new files failed; 61 passed.
- [x] 1.4 Run `python scripts/build-photos.py --only photos`. Verify `git status` under `web/public/photos/` shows only `p-erry-464` removed and `p-erry-512`, `p-erry-coach-640` and `p-erry-coach-1088` added, each with its sidecar, and the photo unit tests pass. If unrelated files were re-encoded, restore only those.
  - *Notes (23 Dec 2026):* only the listed files changed under `web/public/photos/`, none re-encoded; 56 photo tests passed. Built again after the wider crop, with the same file list.

## 2. Words and data

- [x] 2.1 Set CK Song's role and Erry's bio in `seed.ts`, and add the migration `20261223000000_person_head_of_coach_and_erry_bio` (design decision 2). Verify with a database test: it changes the old values, a rerun changes nothing, edited values stay, nobody else changes, and the result equals the seed.
  - *Notes (23 Dec 2026):* `person-coach-migration.test.ts`: both tests pass. All database tests: 161 passed.
- [x] 2.2 Add `COACH_ERRY` to `deck-copy.ts`, and update the fixtures that still call CK Song "CCG Founder" as a team role. Verify `team-media.test.ts` passes and `WELCOME.signedRole` is unchanged.
  - *Notes (23 Dec 2026):* `team-media.test.ts` passes; `WELCOME.signedRole` untouched.

## 3. The coach page

- [x] 3.1 Add Erry's section to `coach/page.tsx` between CK Song and the benefits, omitting it when his record is absent and omitting an empty role or bio. Add `coach__photo` to `site.css` (design decision 5). Verify `pnpm typecheck` passes and `/coach` shows both people in order.
  - *Notes (23 Dec 2026):* typecheck exit 0; order seen in the after shots and checked in 3.2.
- [x] 3.2 Add Playwright checks: order and content of `/coach`, no `mailto:` or `tel:`, no Pause in his section, photograph above words at 390 px, "Head of Coach" on all three pages, the welcome note's signature, and `p-erry` on `/team`. Verify they pass, and that the `.coach__portrait` pin in `framing.spec.ts` passes unedited.
  - *Notes (23 Dec 2026):* 4 new tests in `public.spec.ts` pass; `framing.spec.ts` passes unedited at 390 and 1440.
- [x] 3.3 Capture the same 9 views into `CRIMSUN_POOL/add-erry-coach-section-review/after/` and look at each: whole face, no pale rectangle, heads matching on `/team`, no words over his face. Apply design decision 6 if needed. Verify by noting what was seen here.
  - *Notes (23 Dec 2026):* the first version failed: with the `frame` recipe the portico was a soft pale box and his face was dulled. Fixed as design decision 6 allows (fade as an ellipse about him, no dimming, crop widened to 1500 × 1709). After: whole face, no box and no words over his face at 390, 1024 and 1440; on `/team` and Home his head and eye line match the other four.
- [x] 3.4 Update `PRODUCT.md` (team, `/coach`), `DESIGN.md` (portraits) and the outdated "Erry Sunarli's title" entry in `README.md`. In task 5.4 of `update-ccg-site-photos-testimonials-programs`, note that this change replaces it. Verify no document still calls his title or description undecided.
  - *Notes (23 Dec 2026):* done; the README entry is removed, and no document calls his title or description undecided.

## 4. Verify and release

- [x] 4.1 On the NTFS copy run the full gate: `pnpm typecheck` alongside the unit tests, then the database tests, `pnpm build`, clear `.next/cache`, and all Playwright projects (the database tests and Playwright share one test database, so not at the same time). Verify 0 new failures and record the counts here; the byte budgets and layout-shift checks for `/coach` are part of this run.
  - *Notes (23 Dec 2026):* typecheck exit 0; unit 451 passed, 1 skipped, 1 failed (the known `lab-bridge` baseline: the NTFS copy has no `lab` folder); database 161 passed; `next build --webpack` passes, built on the test database so the pages carry the seed.
    - Playwright, 554 tests in 7 projects: **513 passed, 41 skipped, 0 failed**, counting each test's last run. The first run used four streams at once and ran the machine out of memory (crashed browsers and one server), so it was not accepted: every file with a crash or an unrun test was rerun in full, two streams at most, and passed.
    - `/coach` passes the byte-budget and layout-shift checks at 390 and 1440 px.
- [x] 4.2 Show the owner the after-screenshots and the wording, and ask for Erry's confirmation of his description and for the go-ahead to push. Verify by recording who approved the wording, when, and the final text here.
  - *Notes (23 Dec 2026):* asked whether Erry had confirmed the text and whether to commit and push, the owner answered "yes" (23 Dec 2026). Final text as in proposal.md, "Proposed wording"; the site shows *Recipe of Life* without italics.
- [x] 4.3 Commit by path on `main-clean`, then push. Verify on https://ajarin.org that `/coach` shows both people, `/team` and Home show "Head of Coach" and the new portrait, and `/photos/p-erry-464.webp` answers 404. If old people data is still served, see design, Risks.
  - *Notes (23 Dec 2026):* pushed `713b0eb..a269cc4`; ajarin.org served the new `/coach` about 2½ minutes later. Live: `/coach` shows both people with "Head of Coach" and "GM Indonesia"; `/team` and Home show "Head of Coach" and `p-erry-512`; Home's welcome note still says "CCG Founder"; `p-erry-464.webp` answers 404 and the three new files 200. No old people data was served.
