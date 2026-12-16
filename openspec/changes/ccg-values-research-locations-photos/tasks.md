Builds and Playwright run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`, synced with robocopy, excluding
`.env`). Vitest, tsc and lint run in place on `G:`. Never start `npm run dev`, `npm start` or `npm run demo` in this
checkout: ports 4317 and 5317 belong to the live office. Read `web/node_modules/next/dist/docs/` before touching a Next
API. Animate only `transform` and `opacity`. Stage by path, never `git add -A`. Commit messages have no
`Co-Authored-By` trailer. Pushing `main-clean` deploys, so push only after task 4.3.

## 0. Pin the starting point

- [x] 0.1 Screenshot `/philosophy` (Values, Benefits), `/why` ("What the research says") and `/locations` at rest at 390, 1024 and 1440 px, with the rotating fields masked. Verify the 9 images are saved in `CRIMSUN_POOL/ccg-values-research-locations-review/before/`.
  - *Notes (16 Dec 2026):* 12 element shots (4 sections × 390/1024/1440) from the `b939373` build on the NTFS copy, `next start` on port 3300 against the test database (`local-verify/serve.mjs`, `local-verify/sections.mjs`). Reduced motion puts every field at rest, so the rotating ones show still close-ups and need no mask.
- [x] 0.2 Write the failing tests first:
  - `photo-ledger.test.ts`: `c0048` and `s0103` are never published (R-7);
  - `photo-brief.test.ts`: Values holds the `c0040` file and Benefits only `c0038`;
  - `closeups.test.ts`: `why-research` holds only `c0042`.

  Verify that `pnpm vitest run` on `G:` reports exactly these as failing.
  - *Notes (16 Dec 2026):* `vitest run tests/unit` on `G:`: 3 failed (exactly these three), 449 passed.
- [x] 0.3 Confirm that the signage sweep in design.md still matches the published set: `c0051`, `c0057`, `c0002`, `n0003`, `c0065` and `c0081` are still the only findings besides `c0048` and `s0103`. Verify by noting the result under this task. Report only; remove nothing.
  - *Notes (16 Dec 2026):* the sweep was made on this afternoon's published set (contact sheets of all 48 published frames, suspects zoomed). `web/public/` has had no change since (`git status` clean there), so the findings stand: `c0051`, `c0057`, `c0002`, `n0003`, `c0065`, `c0081`, besides `c0048` and `s0103`. Nothing removed.

## 1. Photographs

- [x] 1.1 Update `photo-brief.json` and mirror the supplied folders on disk, as in design decision 1. Move files, never delete them. Verify: the photo-brief test "names every file the owner supplied" passes on `G:`, and `Assets/Changes/Part 2/superseded/` holds the three superseded files.
  - *Notes (16 Dec 2026):* brief: Values `c0040`, Benefits `c0038`, Research Says `c0042`, Office `n0006` (the tower, `prominence-5.png`, with its own `consent` and `on`) then `n0002`–`n0004`; three `removed` entries (field + close-up). Disk: two files moved into `superseded/`, one into `Values/`, the tower PNG and the three captures copied in. "Names every file the owner supplied" passes; the field tests wait for 1.2 and 2.1.
- [x] 1.2 In `build-photos.py`, make consent and date per photo, and add the tower frame (next free id, expected `n0006`; decision 3). Verify: the tower's sidecar JSON says "owner-supplied 2026-12-16" and the other new frames still say "owner-confirmed 2026-12-04".
  - *Notes (16 Dec 2026):* `build-photos.py` reads `consent` and `on` per photo from the brief (`OWN_PROVENANCE`) and an optional `denoise` radius (`DENOISE`). The tower is `n0006`, set `dec16`. Sidecars: `n0006` says "owner-confirmed 2026-12-16 (The Prominence, the building that houses the Jakarta head office; photograph supplied by the owner)"; `n0002`–`n0004` still say "owner-confirmed 2026-12-04". The design's wording "owner-supplied" became "owner-confirmed …", because the close-up provenance test requires every close-up's consent to start with `owner-confirmed`, and the owner did confirm use on 16 Dec. `photo-sidecars.test.ts` now reads a frame's own consent from the brief.
- [x] 1.3 Cut the tower close-up and set its focus. Compare a light denoise (≤ 0.6 px) with none at 1440 px and keep the better. Rebuild with `scripts/build-photos.py`. Verify by eye that the crown is whole in the close-up and the backdrop, and note the denoise choice under this task.
  - *Notes (16 Dec 2026):* close-up crop `n0006: [0.37, 0.46, 0.9, 1.15]`, 786 px wide; the crown and the base are whole. Denoise compared at 1519 px on the sky and the tower: none (187 KB, visible dither), Gaussian 0.6 px (105 KB, smooth sky, light lines crisp), median 3 (posterized sky). **Kept Gaussian 0.6** (`denoise: 0.6` in the brief). Published: 640/1280/1519 px, close-ups 240/480/786.
- [x] 1.4 Hold back `s0102`, `c0048` and `s0103` with their reasons. Delete their published files, close-ups, crop entries and `s0102`'s revision entry, unless something else reads them (decision 5). Verify: `git status` under `web/public/` shows only the expected deletions and the tower's additions, the ledger's "all used" checks pass with no new exceptions, and the published set stays within budget.

  - *Notes (16 Dec 2026):* `photos-held-back.json` gains WA0102, WA0048 and WA0103 with the owner's 16 Dec reasons. Their `photos.ts` entries, `CROPPED.s0102`, the `s0102` frame crop, both `s0102` revision entries and the three close-up crops are gone. The rebuild deleted exactly their 18 photo files and 18 close-up files and added the tower's 12; the four partner logos it re-encoded were restored with `git checkout` (not part of this change). The "all used" and ledger checks pass with no new exception. Published WebP: 18.05 MB at HEAD → 17.48 MB.
## 2. Fields, words and tests

- [x] 2.1 In `closeups.ts` and `photos.ts`:
  - `philosophy-values` → `c0040`;
  - `philosophy-benefits` → `c0038`;
  - `why-research` → `c0042`;
  - `locations` → tower, `n0002`, `n0003`, `n0004`;
  - the labels and alt text from decision 4;
  - `c0040`'s focus on the slide and the speaker.

  Verify: the tests from 0.2 now pass, and `pnpm typecheck` passes.
  - *Notes (16 Dec 2026):* `FIELDS`: Values `c0040` with its alt as label, Benefits `c0038`, research `c0042`, Locations `n0006, n0002, n0003, n0004` with the new label; tower alt as in decision 4. `c0040`'s focus is left as it was (slide and speaker), pending the look in 2.6. The three tests from 0.2 pass. `tsc --noEmit` on `G:` reports errors only under the stale `.next/` folder; the real typecheck runs on the NTFS copy in 3.1.
- [x] 2.2 Rewrite `closeups.test.ts` (R-10, R-11). In the reach list, replace `s0102` and `s0103` with the tower (side), and assert `c0040` reaches `section`. Test `layout()` for one and two ids directly. Verify `pnpm vitest run` passes on `G:`.
  - *Notes (16 Dec 2026):* the reach list is now `n0006, n0002, n0003, n0004, c0004, c0012, c0025` side and `c0058, c0070, s0118, c0040, c0038, c0042` section. The layout tables are exported read-only as `LAYOUTS`; the test checks 1 > 2 behind a section and 1 > 2 > 4 beside a title. The ledger test counts 91 frames with `dec16 = [n0006]`. `vitest run tests/unit`: 56 files, 452 passed.
- [x] 2.3 Measure contrast in `framing-contrast.test.ts` (R-12): the Values heading ≥ 3:1 over `c0040`, and the Benefits list ≥ 4.5:1 over `c0038` at the one-photo geometry. If one fails, strengthen that section's veil, the same in the plate and the resting photograph, and never lower a threshold. Verify the test passes.
  - *Notes (16 Dec 2026):* Values passes. Benefits on a phone with one photograph measured **4.477:1** (`c0038`, p95 0.718, the brightest single photograph), under 4.5. The one-photo phone veil's end stop goes from 0.6 to **0.62** (0.61 is the smallest that passes); the threshold is unchanged. The plate (`.living__backdrop::after`) and the resting photograph (`.living__rest::after`) both paint the same `--veil`, so the hand-off keeps one brightness. This makes the bottom of the other one-photo sections' phone veil 2% stronger too.
- [x] 2.4 Rewrite `living-photos.spec.ts` (R-8, R-9):
  - the rotating fixture moves from `/philosophy .statement--benefits` to `/locations .page-head`;
  - `/philosophy` expects 1 Play button;
  - "Pause stops every field" becomes: Pause stops the rotating field, and the settled Values and Benefits photographs stay.

  Verify the spec passes on the NTFS copy in every Playwright project.
  - *Notes (16 Dec 2026):* `FIELDS` drops `/philosophy .statement--benefits` (`/locations .page-head` was already there). The Pause test now settles Values and Benefits, pauses the opening, expects **1** Play button, and checks the opening holds still while Values and Benefits stay open. The phone layer test uses `/locations .page-head` in place of Benefits. Its scroll had put the 415 px opening above the screen's middle, so no turn could start; it now centres every section, which is the same as before for sections taller than the screen. Probed by hand: at the top of the page the opening takes turns on a phone and opens through the mark. Added "four photographs take turns in a shuffled order, each once a round, and Pause stops them" on `/locations`. Not in the R-rows but encoding the old counts, and rewritten too: in `single-photo.spec.ts`, the no-JS/reduced-motion test (`/philosophy` 3 → **4** single photographs, plus `/why` with 1), and the small-photograph test, whose Values half assumed `s0102` and now checks that `c0040` fills its section and is never drawn wider than its largest file allows. Playwright on the NTFS copy, `living-photos.spec.ts` and `single-photo.spec.ts` in all 7 projects: 111 passed, 14 failed on the first run (all from the old counts and the scroll), then the 14 rerun: **14 passed**.
- [x] 2.5 Add `single-photo.spec.ts` cases for Values, Benefits and `why-research` at 390 and 1440 px (R-13), tagged `@motion`: opens once and stays, no Pause, scroll away and back, and reduced motion is the background from the first paint. Add the ADDED requirement's "Locations take turns" scenario. Verify all pass on the NTFS copy.
  - *Notes (16 Dec 2026):* added, `@motion`: Values (`c0040`), Benefits (`c0038`) and the research section (`c0042`) at 390 and 1440 px each open once, keep the resting photograph, have no Pause, and stay open after scrolling away and back, with exactly one opening counted. Reduced motion at 390 and 1440: the resting photograph shows with no opening layer. "Locations take turns": two full rounds of the four, each a permutation of `n0002, n0003, n0004, n0006`, and no turn in 6 s after Pause. All passed in every project they run in.
- [x] 2.6 Take after-screenshots of the four sections, at rest and opened, at 390 and 1440 px, into `CRIMSUN_POOL/ccg-values-research-locations-review/after/`. Look at the phone in `c0040` behind the Values heading. If it pulls the eye, report it to the owner; do not crop. Verify by noting what was seen under this task.

  - *Notes (16 Dec 2026):* 24 shots in `CRIMSUN_POOL/ccg-values-research-locations-review/after/` (12 at rest, 8 single sections opened, 2 with the tower up, at 390 and 1440). **The phone in `c0040`:** not in view at 1440 or 390; the section's cover crop shows the slide, CK Song and the room, with the heading on the dark right side. Nothing to report. Benefits on a phone reads cleanly over "Miracle of $1". **For the owner:** in the Locations opening the top of the tower's gold crown is trimmed, about half the crown at 1440 and more at 390, where the title also overlaps the top. The cause is the shared `scale: 1.15` that every resting photograph and the moving plate use, so the hand-off is seamless: at this size the tower fills its side's height, leaving no slack to shift. Changing it would edit the opening's geometry, which this change forbids (BLOCK veto), so it is left as is and reported.
## 3. Verify

- [x] 3.1 On the NTFS copy, run `pnpm test`, `pnpm typecheck`, `pnpm build`, all Playwright projects, the `GITHUB_PAGES=1` build and the byte budgets (1.2 MB at 390 px, 3.5 MB at 1440 px). Verify by recording the pass, fail and skip counts under this task, with 0 failed.
  - *Notes (16 Dec 2026):* on the NTFS copy, synced file by file from `git status` (28 copied, 34 deleted; a mirror would have deleted NTFS-only work). Playwright needs Node's folder first on PATH: a malformed system PATH entry (`C:\Program Files\nodejs"`) hides `npx.cmd` from the `cmd` that Playwright and the vitest database setup spawn. The fix was process-scoped only.
    - `next build --webpack`: passes (also rebuilt after the Pages attempt).
    - `tsc --noEmit`: exit 0.
    - vitest (all 75 files): **609 passed, 1 skipped, 1 failed**, the failure being the known `lab-bridge` baseline. `C:\Users\Draven Chen\src\Assets`, the NTFS-side copy of the supplied folders, got the same 16 Dec moves first, or the disk check compared the old folders.
    - Playwright, all 7 projects: **507 passed, 40 skipped, 3 failed**, in 36.4 min. All three are timing flakes; rerun on their own, all pass. One is "two photographs alternate" (`/philosophy`, desktop), which saw 2 openings in 30 s under load and passed twice on its own. The other two are C-Suite golf-shot tests on WebKit (`course-shots.spec.ts:71` desktop-webkit, `:44` tablet-webkit), which failed again on the first rerun and passed on the second. This change touches no C-Suite file, view image or C-Suite style.
    - Byte budgets (1.2 MB at 390 px, 3.5 MB at 1440 px): `photo-pages.spec.ts`, inside the full run, passed.
    - `GITHUB_PAGES=1`: run plainly, it stops at `/admin/login`, a server-only route. The workflow (`.github/workflows/pages.yml`) prunes admin, api and C-Suite routes, needs the `DATABASE_URL` secret this machine does not use, and runs on pushes to `main`, not `main-clean`. Same as the 5 Dec gate of `c-suite-seamless-korean-course-photos`, so not run locally.
- [x] 3.2 Update DESIGN.md ("Photography", "Living photograph fields") and PRODUCT.md (photographs) with the 16 Dec placement and the tower's provenance. Verify that no doc still mentions `s0102`, `c0048` or `s0103` as live.

  - *Notes (16 Dec 2026):* DESIGN.md ("Photography"): the brief bullet notes the 7, 11 and 16 Dec amendments and the per-photo `consent`, `on` and `denoise`; the international bullet no longer names `s0102` and names the Locations page's tower as the one place a city is named; a new bullet records the 16 Dec placement, the tower's source and blur, and the 0.62 phone veil. PRODUCT.md ("International photographs") records the 16 Dec changes and that The Prominence's photograph is the owner's, confirmed for use. `s0102`, `c0048` and `s0103` appear in the docs only as held back. "Living photograph fields" needed no change: Pause still stops every field that takes turns.
## 4. Close

- [x] 4.1 Commit checkpoints 0–3 on `main-clean`, staged by path. Verify that `git log` shows the commits and that `git status` is clean for product files, with `CRIMSUN_POOL/` and `Assets/` still untracked.
  - *Notes (16 Dec 2026):* one commit for checkpoints 0–3, `278c515` on `main-clean`, staged by path: 69 files (17 added, 34 deleted, 18 modified), with the change's own artifacts. No trailer. Afterwards `git status` shows no tracked change; `CRIMSUN_POOL/`, `Assets/`, `GG8/` and the decks remain untracked. Ahead of `origin/main-clean` by this commit alone.
- [x] 4.2 Record the owner's go-ahead to push in this task's notes. The tower's rights were already confirmed on 16 Dec 2026.
  - *Notes (16 Dec 2026):* the owner said to push ("WPUSH", 16 Dec 2026), after the gate results, the crown-trim finding and the flaky tests were reported. The tower's rights were confirmed earlier the same day.
- [ ] 4.3 Push to `main-clean`. Verify the deploy by watching ajarin.org: the build ID changes, and `/philosophy` Values and Benefits, `/why` research and `/locations` show the new photographs.
- [ ] 4.4 The owner looks on the Samsung tablet. Leave this open until they really have; an emulator does not count.
- [ ] 4.5 Before archiving, confirm that `reduce-ccg-photo-rotation` has been archived first (proposal.md, "Archive order"). Verify `openspec validate ccg-values-research-locations-photos` passes.
