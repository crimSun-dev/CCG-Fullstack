Builds and Playwright run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`, synced by file from `git status`, never `.env`). Never start `npm run dev`, `npm start` or `npm run demo` in this checkout. Stage by path. Commit messages have no `Co-Authored-By` trailer. Pushing `main-clean` deploys, so push only after 3.2.

## 1. The photograph

- [x] 1.1 Add the crop `p-sandi-coach` to `portrait-crops.json`, the table of second crops to `build-photos.py` (design decisions 1 and 3), and the portrait to `COACH_PORTRAITS` in `photos.ts` with alt text for the wider view. Update `photo-ledger.test.ts`: two coach portraits, Sandi's from `PEOPLE/SANDI.jpeg`, with the frame shape of Erry's to within 0.01 and published at 900 px. Verify `pnpm typecheck` passes.
  - *Notes (24 Dec 2026):* typecheck exit 0; the ledger test passes.
- [x] 1.2 Run `scripts/build-photos.py`. Verify with `git status` and `git diff --stat` that the only changes under `public/` are the new `p-sandi-coach-900.webp` and its sidecar, that `photo-measures.json` gains only that entry, and that the photo unit tests pass.
  - *Notes (24 Dec 2026):* `p-sandi-coach` 900 × 1025 built; `photo-measures.json` gains only that entry. The run also re-encoded the four partner logos, unrelated to this change (probably another version of the image library), so those were put back; under `public/` only the two new files remain. Unit tests: 453 passed, 1 skipped, 1 failed (the known `lab-bridge` baseline of the NTFS copy).

## 2. The coach page

- [x] 2.1 Point Sandi's entry in `COACHES` at `p-sandi-coach`; remove `photoClass` from `deck-copy.ts` and `coach/page.tsx`, and `.coach__photo--sandi` from `site.css` (design decision 4). Verify `pnpm typecheck` passes, a search finds neither name in `src`, and `team-media.test.ts` passes.
  - *Notes (24 Dec 2026):* typecheck exit 0; neither name is left in `src` or `tests`; `team-media.test.ts` passes.
- [x] 2.2 In the Playwright coach test, replace the 512 px check: at 390, 1024 and 1440 px Sandi's photograph is as wide and as high as Erry's to within 1 px, and no wider than 900 px. Add a check that `/team` still shows `p-sandi-512.webp`. Verify both pass and `framing.spec.ts` passes unedited.
  - *Notes (24 Dec 2026):* the coach test passes at 390, 1024 and 1440, the team check passes, and `framing.spec.ts` passes unedited.
- [x] 2.3 Screenshot `/coach` at 390, 1024 and 1440 px, before (from ajarin.org) and after, and `/team` after, into `CRIMSUN_POOL/match-sandi-coach-photo-size-review/`. Look at each: heads about the same size, whole face, no box, no words over the face, the other two sections as before, and how far "BLACK SKY" can be read. Verify by noting what was seen here.
  - *Notes (24 Dec 2026):* seen at 390, 1024 and 1440: the three heads about the same size, whole face, no box, no words over the face, CK Song's and Erry's sections as before; `/team` keeps the close portrait. "BLACK SKY" is very faint at the foot of the picture, and on a phone it lies behind the end of the name. The step in the page background in the tall shots comes from the capture. Side by side: `compare-390.png`, `compare-1024.png`, `compare-1440.png`.
- [x] 2.4 Update the portrait notes in `DESIGN.md` and the coach page entry in `PRODUCT.md`. Verify neither still says `/coach` uses Sandi's team portrait.
  - *Notes (24 Dec 2026):* both updated.

## 3. Verify and release

- [x] 3.1 On the NTFS copy run the full gate: `pnpm typecheck`, the unit tests and the database tests side by side, then the build on the test database, then all Playwright projects in at most two streams, only one of which uses the test database. Verify 0 new failures and record the counts here.
  - *Notes (24 Dec 2026):* typecheck exit 0; unit 453 passed, 1 skipped, 1 failed (the known `lab-bridge` baseline); database 163 passed; the build passes (the install step was skipped, as no dependency changed).
    - Playwright, 554 tests in 7 projects, two streams sharing no tests: **512 passed, 40 skipped, 2 failed**. Both failures are photo-rotation counts within a time limit in `living-photos.spec.ts` (`/philosophy`, `/locations`), which this change does not touch; each passed twice with nothing else running, so they are counted as load.
- [x] 3.2 Show the owner the after-screenshots, mention the "BLACK SKY" cue card, and ask for the go-ahead to commit and push. Verify by recording the answer here.
  - *Notes (24 Dec 2026):* shown the comparisons and told about the cue card, and asked whether to commit and push if the browser tests find nothing new, the owner answered "Yes, push".
- [x] 3.3 Commit by path on `main-clean`, then push. Verify on https://ajarin.org that `/coach` serves `p-sandi-coach-900.webp` at the size of Erry's photograph, and `/team` still shows the close portrait.
  - *Notes (24 Dec 2026):* `aa4b672` was live about 135 s after the push. On ajarin.org `/coach` serves `p-sandi-coach-900.webp` at 473 × 539 (1440 px), 371 × 422 (1024 px) and 390 × 444 (390 px), the size of Erry's photograph to within 0.1 px; `/team` still serves `p-sandi-512.webp`.
