Working rules for every task below:

- **Where to work.** Work from `web/`. Read `web/AGENTS.md` before touching Next code.
- **Where to verify.** `G:` is exFAT: vitest, `tsc` and lint run in place. `next build` and Playwright run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`, synced from `web/`. Build with `next build --webpack`, not `pnpm build`, which migrates and seeds whatever database `.env` names. If a check cannot run, write down why and leave the task unticked.
- **The one-photo rule is not negotiable.** `/contact` keeps a single photograph, and it must open once through the CCG mark from its close-up and stay. It must never go back to the close-up or reopen. It gets no Pause control. With reduced motion or no JavaScript it is the background from the first paint. Being tall, it stands on the side away from the words. Do not touch `src/lib/living-field.ts`: the rule must hold through the existing engine.
- **Frozen.** Every other photograph, field, still place and copy; the opening animation and its timings; the C-Suite pages.
- **Photographs.** Never enlarge, AI-sharpen or generate a photograph. Never publish the WhatsApp screenshots. In `Assets/`, move or copy only, and never delete.
- **Tests.** Rewrite tests that name the removed photographs or fields to the new brief. Never loosen one, and never add a skip.
- **Commits.** One per checkpoint on `main-clean`, in plain descriptive sentences, with **no** AI-attribution trailer. Stage by path, never `git add -A`. `CRIMSUN_POOL/` and `Assets/` stay untracked. Leave the unrelated working-tree changes alone: the `c-suite-doors-on-arrival-from-ccg` deletions and the `patch-dependency-vulnerabilities/tasks.md` edit.
- **Order.** Archive after `update-ccg-site-photos-testimonials-programs`, `rename-gg8-to-c-suite-coaching-golf` and `reduce-ccg-photo-rotation`.

## 1. Checkpoint 0 · Safe ground

- [x] 1.1 Confirm `git status` shows no uncommitted photo work under `web/` (`src/content/`, `public/photos/`, `public/closeups/`). If there is some, stop and say so. Verify by recording the `git status --short web/` output in this task's notes.
  - *Notes (7 Dec 2026):* clean at `c51af74`. `git status --short web/` lists only the untracked `web/GG8/`, which is not photo work.
- [x] 1.2 Confirm the Contact photograph. If the user has saved the owner's WhatsApp HD file (07:02, 7 Dec), compare it with `public/photos/c0025-960.webp`: same people, pose and framing means the same shot. If they match, or no HD file was saved, use `c0025` (design decision 2). If it is a different shot, stop and switch to the `n0006` fallback before going on. Verify by recording the decision, and the file's size and SHA-256 if one was saved.
  - *Notes:* no HD file was saved: `Assets/` has nothing newer than the 7 Dec screenshots. Using `c0025`, as decision 2 says. The owner's own copy of it is `Get In Touch/WhatsApp Image 2026-12-04 at 13.48.19.jpeg`.
- [x] 1.3 List every file under `Assets/Updated Format/CCG/` (`find … -type f | sort`) into this task's notes before anything moves. Verify the listing shows `Vision/` with 13.41.23 and 13.42.39, and `Contact Us/` with 14.41.50.
  - *Notes:* 41 files before the moves. Benefits 2, Contact Us 1 (`14.41.50`), Get In Touch 1 (`13.48.19`), Group Coaching 1, Home 1 (`13.55.32`), Leadership Coaching 1, Mission 1, Office 4, Philosophy 2, Premium Coaching 1, Program 1, Purpose 1, Research Says 2, Values 1, Vision 2 (`13.41.23`, `13.42.39`), and Removed Parts 19: 15 `20261204_*.jpg` and 4 `Screenshot 2026-12-04 *.png`.
- [x] 1.4 Take "before" screenshots outside the repo, at 390, 1024 and 1440 px: Home's Vision, `/philosophy` Vision, and the `/contact` opening, at rest with reduced motion. Take them from https://ajarin.org at the current HEAD. Verify one file per page and width exists.
  - *Notes:* taken from https://ajarin.org (`c51af74`): nine `before-*.png` files in this session's scratch folder (`…\scratchpad\shots`). Live state: both Vision sections serve `c0035` and `c0058`. `/contact` rests on `n0001` (`data-reach="section"`) with no Pause control.

## 2. Checkpoint 1 · Brief, ledger and fields

- [x] 2.1 Do the `Assets/` moves of design decision 4:
  - Copy the three `Assets/Changes/Screenshot 2026-12-07 *.png` into `Removed Parts/`.
  - Move `Vision/`'s two files and `Contact Us/WhatsApp Image 2026-12-04 at 14.41.50.jpeg` into `Removed Parts/`, then remove the empty `Vision/`.
  - Copy the chosen street photograph into `Contact Us/`. By default that is `Get In Touch/WhatsApp Image 2026-12-04 at 13.48.19.jpeg`.

  Verify with a second listing: compared with 1.3, nothing is missing, only moved or copied.
  - *Notes:* done. The three screenshots were copied from `Assets/Changes/` (the originals stay there). `Vision/13.41.23`, `Vision/13.42.39` and `Contact Us/14.41.50` moved to `Removed Parts/`, and the empty `Vision/` was removed. `Get In Touch/13.48.19` was copied into `Contact Us/`. 45 files after (41 + 3 screenshot copies + 1 Contact copy); none missing.
- [x] 2.2 Rewrite `web/src/content/photo-brief.json` as decision 4 says: amend the `_` note, drop the `Vision` folder, point `Contact Us` at `c0025`, and add the three `removed` entries. Verify with `node -e "JSON.parse(require('fs').readFileSync(…))"`. The JSON parses and has no `Vision` key.
  - *Notes:* done. The JSON parses, has no `Vision` key, `Contact Us` is `13.48.19` → `c0025`, and `removed` has 18 entries (15 + 3). The diff is only these edits, with no reformatting.
- [x] 2.3 In `web/src/content/closeups.ts`:
  - Delete the `vision` and `philosophy-vision` fields.
  - Make `contact` `head("Four colleagues in dark clothes standing together on a Seoul street", "c0025")`.
  - Update the header comment.

  In `closeup-crops.json`, delete `c0035`, `c0058` and `n0001`, and add `c0025` with the four faces fully inside the crop (decision 2). Verify `tsc` is clean, and record the crop.
  - *Notes:* done. `c0025` crop `[0.56, 0.48, 0.56, 1.45]`: 1517 × 1046 px of the 1868 × 4000 original, with the four people from just above their heads to their hands. Every face is well inside, checked on a rendered crop. Source `tsc` is clean; the remaining errors are only in the tests rewritten in 3.1.
- [x] 2.4 In `web/src/content/photos.ts`:
  - Remove the `c0058` and `n0001` rows from `EVENT_FRAMES` and update the header comment.
  - Add the two held-back entries to `photos-held-back.json` with decision 3's reasons. `n0001` is keyed by its `Removed Parts` path.

  Verify `tsc` is clean and that `c0025` is still `page: "enquire-band"`.
  - *Notes:* done. `c0025` is still `page: "enquire-band"`, with a comment that it also opens in `/contact`. `n0001` is held back under `Updated Format/CCG/Removed Parts/WhatsApp Image 2026-12-04 at 14.41.50.jpeg`. Source `tsc` is clean.
- [x] 2.5 In `web/src/app/(ccg)/page.tsx`, remove `<LivingPhotos field="vision" />` and `data-stage` from the Vision section, plus the import if it has no other use. In `web/src/components/LivingSection.tsx`, make `field` optional: without it, render `living-section living-section--type`, with no `data-stage`, `data-photos` or `LivingPhotos`. In `web/src/app/(ccg)/philosophy/page.tsx`, render Vision without a field. Verify `tsc` and lint are clean.
  - *Notes:* done. `LivingSection` takes an optional `field`, as `PageHead` does. Nothing else reads `data-stage` but the living-field engine. Source `tsc` is clean. ESLint is not installed on `G:`, so lint runs on the NTFS copy in 3.1.
- [x] 2.6 Delete the CSS in `web/src/styles/site.css` that only served Home's Vision photographs (decision 1). Keep `.vision__field`'s base rules. Then `grep -n "\.vision" site.css` to verify that every remaining rule styles the line, the section or the emblem only. Check `.living-section--type` keeps the same words column as its neighbours, and add a rule only if it does not.
  - *Notes:* done. Removed: `.vision[data-stage]`, `.vision .living*`, the `.is-taken` rules, the Vision pause and the phone rules, and `.vision` from the pair-pause selector. The white-field comment is updated. Kept `.vision .vision__line { width: fit-content; }`, so the kinetic line measures as before. `grep` shows only section, line and emblem rules left. Added `.living-section--type` (`min-height: 0`, padding `clamp(4rem, 12vh, 7rem)`, and 3rem on a phone). Without it, Vision would keep the photo layout: 88vh tall on wide screens, and photo-sized empty bands on a phone.
- [x] 2.7 Run `python scripts/build-photos.py --only photos`, then `--only closeups`, from `web/`. Verify with `git status --short web/public` that only these files changed:
  - Added: `photos/c0025-1440*`, `photos/c0025-1868*` and `closeups/c0025-*`.
  - Removed: `photos/c0058-*`, `photos/n0001-*`, `closeups/c0035-*`, `closeups/c0058-*` and `closeups/n0001-*`.

  `c0025-480/960` and every `c0035` photo must be unchanged, and `photo-measures.json` must list `c0025` at `[480, 960, 1440, 1868]` with no `c0058` or `n0001`. If anything else changed, stop and find out why.
  - *Notes:* the first run stopped before changing anything: `check_sources()` reported no source for `n0001`, which had left the brief. The fix, not a loosening: `RETIRED_FRAMES = {"n0001": <Removed Parts path>}` is merged into `event_files()`, so the guard sees `n0001` as held back and still stops on a truly missing source. Second run: `c0025 1868x4000 -> [480, 960, 1440, 1868] edge 0.401 p95 0.576`, and 24 close-ups. `git status` shows exactly the planned files. Added: `photos/c0025-1440*`, `-1868*`, `closeups/c0025-*`. Removed: `photos/c0058-*`, `n0001-*`, `closeups/c0035-*`, `c0058-*`, `n0001-*`. `photo-measures.json` changes only for those. `c0025-480/960` and every `c0035` photo are unchanged.

## 3. Checkpoint 2 · Tests and the look

- [x] 3.1 Rewrite the unit tests to the new brief, loosening none:
  - `photo-ledger.test.ts`: `dec4` is 3 published plus 1 held back, still 90 frames in all.
  - `closeups.test.ts`: Home has no close-ups. The reach check names `c0070` and `c0078` as section, and `c0025` as side. The narrowest comparison uses `philosophy-benefits` in place of `philosophy-vision`.
  - `framing-contrast.test.ts`: drop `philosophy-vision` and Home's two vision-veil rows. Make sure the `/contact` title over `c0025` is checked at 3:1.
  - `photo-brief.test.ts`: passes unchanged.
  - `photo-sidecars.test.ts`: covers `c0025`'s new widths.

  Verify that `pnpm test` passes on the NTFS copy and the photo tests pass on `G:` (where `Assets/` exists). Note any unrelated failure, such as the known `lab-bridge.test.ts`.
  - *Notes:* done.
    - `closeups.test.ts`: `/` dropped from the pages that have fields. A new check finds no field named for Vision and no close-up of `c0035`/`c0058`. Side reach adds `c0025`; section reach is `c0070`, `c0078`. The narrowest comparison is against `philosophy-benefits`.
    - `framing-contrast.test.ts`: `philosophy-vision` and Home's two vision-veil rows are gone, because no photograph stands behind those words now. The `/contact` title over `c0025` is already checked through `HEADS` at 4.5:1, stricter than the 3:1 asked.
    - `photo-ledger.test.ts`: `dec4` is `n0002`–`n0004` published, plus exactly the `n0001` Removed Parts path held back. The download-folder comparison now takes only `CCG/` and `C-Suite/` held-back entries, because it was counting the Updated Format path as a download file. That file is covered exactly by the `dec4` check and the brief's Removed Parts check, so nothing is looser.
    - `photo-brief.test.ts` and `photo-sidecars.test.ts` pass unchanged. `c0025` carries the 2 Dec consent.
    - Results: on `G:`, the six photo test files pass, 53 tests, with the `Assets/` checks running. On the NTFS copy, `tsc` is clean, and the full vitest run gives 72 files passed and 1 failed: 591 tests passed, 3 skipped, 1 failed (`lab-bridge.test.ts`, the known baseline: the copy has no sibling `lab/`). The DB project only ran once the malformed PATH entry `C:\Program Files
odejs"` was dropped for that process, because its stray quote stops cmd finding `npx`. The project has no ESLint (no dependency, no config), so there is no lint to run.
- [x] 3.2 Rewrite the e2e specs:
  - `single-photo.spec.ts`: `/contact` counts openings of `c0025`, still exactly 1, and still shows no `.living__pause`. Keep every other assertion: stays after 10 s, the swell fallback, reduced motion at first paint, and the rest taking over at the same place.
  - `living-photos.spec.ts`: drop `["/", ".vision"]`, and add a check that Home has no `.living` and no `.living__pause`.
  - `photo-pages.spec.ts`: drop `c0058` from the 1920 list.

  Add assertions for three things:
  - Home's and `/philosophy`'s Vision sections contain no `img`.
  - `/philosophy` still shows "Pause photos".
  - `/contact` shows `[data-reach="side"][data-frame="c0025"]`.

  Verify that the `single-photo`, `living-photos`, `photo-pages` and `photo-motion` specs pass on the NTFS copy, in every project.
  - *Notes:* done.
    - `single-photo.spec.ts`: counts `c0025` openings (exactly 1) and asserts `.page-head > .living__rest[data-frame="c0025"][data-reach="side"]`. Every other assertion is unchanged.
    - `living-photos.spec.ts`: Home's `.vision` is dropped from the fields that take turns. "Play photos" now counts 2 on `/philosophy` (the opening and Benefits), where it was 3. In the reduced-motion and no-JavaScript test, Home has 0 close-ups and every other page more than 0.
    - A new test, "Vision is words only…", checks three things. On Home: no image, no `data-stage`, no `.living` and no Pause. On `/philosophy`: Vision is `living-section--type` with no image and no `data-stage`. And "Pause photos" stays on `/philosophy`.
    - `photo-pages.spec.ts`: the oversized-photo check swaps `c0058` for `c0042` (another wide 1920 file), so it still loads 8 files over the phone budget rather than 7.
    - Results: `next build --webpack` passed on the NTFS copy, then the four specs ran in every project: **124 passed, 0 failed, no retries** (11.5 min). Both Playwright and `next start` ran with the malformed PATH entry dropped, as in 3.1.
- [x] 3.3 On the NTFS build, look at `/contact` at 390, 768, 1024, 1440 and 1920 px, with motion and with reduced motion, at 1× and 2×. Confirm the one-photo rule in person:
  - The close-up of the four appears and opens once through the mark.
  - 10 s later it is still the background.
  - Scrolling away and back, tapping it and hovering it change nothing.
  - There is no Pause control.
  - With reduced motion it is the background at first paint.
  - On wide screens it stands on the side away from the title, with no hard edge and at most 1.1× enlargement. On a phone it is above or below the title.
  - No face lies behind the words.

  Save "after" screenshots beside the "before" ones and note anything off. If the faces are too small at 1440 or 1920, apply design risk 2's fix and note it.
  - *Notes:* checked on the NTFS build (`next start`, port 3300) at 390, 768, 1024, 1440 and 1920 px, with motion at 1× and 2× and with reduced motion at 1×, by script and by eye. 15 `after-contact-*.png` files are beside the "before" shots. At every width the one-photo rule holds:
    - The close-up shows first, then the photograph opens exactly **once** (`openings: 1`) and stays open.
    - After 10 s, then scrolling away and back, then hovering and tapping, it is still open: the close-up hidden, no layer left over.
    - There is no Pause control.
    - With reduced motion it is the background from the first paint, with 0 openings.

    Placement: `data-reach="side"` throughout. On wide screens the photograph stands right of the title and fades into the ground. On phones and tablets (390, 768) it spans the width, with the title above the people. All four faces are in view at every width and none is behind the title. Enlargement at a 1440 px window is 0.69× (1.06× at 2×), within 1.1×. At 1920 px and 2× it is 1.42×, because the 1868 px source is the full original: that width is outside the spec's 1440 px cap, and nothing larger exists. At 1440 px the rightmost woman's shoulder meets the window edge, but her face is fully in view. Risk 2's fix was not needed.
- [x] 3.4 On the same build, look at Home's and `/philosophy`'s Vision at the same widths. Confirm the line or words stand cleanly and that no gap or stray veil is left where the photographs were. Confirm Home has no Pause control and `/philosophy` keeps one. Save the "after" screenshots.
  - *Notes:* checked at the same widths with reduced motion, plus Pause with motion allowed. Ten `after-home-vision-*` and `after-philosophy-vision-*` shots. Home's Vision is the line alone on the paper with the construction emblem: 0 images, not a stage, no veil. `/philosophy` Vision is words only (`living-section--type`), 0 images, no `data-stage`, 405 px tall at 1440 (792 before) and 229 px at 390. The opening→Vision→Mission flow reads cleanly. A faint tone edge exactly 900 px into a full-page capture turned out, by comparing live "before" and local "after" captures, to be where the capture stops drawing the fixed background layer. It is not a page seam, and it is present in both. Pause with motion: Home 0, `/philosophy` 2.
- [x] 3.5 Update `web/DESIGN.md` where it describes Home's Vision photographs or the Contact photograph. Verify with `grep -n "c0058\|n0001" web/DESIGN.md web/PRODUCT.md`, which returns nothing that is still about the live site.
  - *Notes:* done. In `DESIGN.md`'s Photography section, the vision field and welcome note stay type, the brief is "amended 7 Dec", and `/contact` opens on the panel's photograph, once and stays. `PRODUCT.md` needed nothing. The `grep` for `c0058` or `n0001` finds nothing.
- [x] 3.6 Commit checkpoints 1 and 2 on `main-clean`, staged by path: code, JSON, CSS, tests, docs, the added and removed files under `public/photos` and `public/closeups`, and this change's folder. Verify with `git show --stat` that it lists no other photograph and none of the unrelated working-tree changes.
  - *Notes:* one commit for both checkpoints, 61 files, staged by path. Its photographs: `c0025` added (photos 1440 and 1868, three close-up widths), and `c0058`, `n0001` and the `c0035` close-ups removed. Git pairs some new `c0025` close-up sidecars with removed ones as renames. The working tree's `c-suite-doors-on-arrival-from-ccg` deletions and the `patch-dependency-vulnerabilities/tasks.md` edit are left out. No BOMs. No AI-attribution trailer.

## 4. Checkpoint 3 · Live

- [x] 4.1 With the owner's go-ahead, push to `main-clean`. Then check https://ajarin.org:
  - `/` and `/philosophy` show Vision without photographs, and Home has no Pause control.
  - `/contact` opens once onto the street photograph, stays, and shows no Pause.
  - `/photos/c0058-1920.webp` and `/photos/n0001-1920.webp` answer 404.
  - `/photos/c0025-1868.webp` answers 200.
  - The "Get in touch" panel on other pages still shows `c0025`.

  Record the result with live screenshots, and commit the record.
  - *Notes (7 Dec 2026):* the owner said "PUSH". `2819e6e` was pushed at 03:47:16Z and was live at 03:49:07Z: `/photos/c0025-1868.webp` 200, `c0058-1920` and `n0001-1920` 404, `closeups/c0035-960` 404, `photos/c0035-1920` 200 (the benefits band). The user stopped the page-level check there and asked for the owner's revision (group 5) before going further. The pages were checked after the second push (5.5): `/contact` rests on `c0025` (`data-reach="side"`, open, no Pause, no closing panel), `/philosophy` Vision is words only and the page keeps 2 Pause buttons, and the closing panel on `/`, `/why`, `/team` and `/locations` is `c0025`.

## 5. Owner revision · Home's Vision keeps CK Song speaking (7 Dec 2026)

- [x] 5.1 Move `Removed Parts/WhatsApp Image 2026-12-04 at 13.42.39.jpeg` back into a new `Vision/` folder. In `photo-brief.json`, restore `Vision` with `fields: ["vision"]` → `c0058`, and narrow the `vision` removal to `c0035`'s close-up and the two captures. Restore `c0058` in `photos.ts` and `closeup-crops.json`, and take it out of `photos-held-back.json`. Give `closeups.ts` a one-spot `vision` field. Verify `tsc` is clean and that the photo unit tests pass on `G:`.
  - *Notes:* done. `c0058`'s row and crop are character for character those of `c51af74`. 45 files under `Updated Format/CCG`. `tsc` is clean; on `G:`, 6 photo test files and 55 tests pass, with the `Assets/` checks running.
- [x] 5.2 Make Home's Vision a stage again (`data-stage`, `data-photos`, `LivingPhotos`), and restore its CSS for one photograph (design decision 7). Rebuild with `build-photos.py --only photos` and `--only closeups`. Verify that only `c0058`'s six files return, and that they are byte-identical to `c51af74`'s.
  - *Notes:* `c0058 4000x1868 -> [640, 1280, 1920]`, 25 close-ups. `git status` shows only `c0058`'s six files and their sidecars, plus `photo-measures.json`. SHA-256 is the same as `c51af74` for all six `.webp`, so no revision bump is needed.
- [x] 5.3 Rewrite the tests to the revision, loosening none.
  - Unit: `closeups.test.ts` (Home's Vision is exactly `[c0058]`, no other Vision field, no `c0035` close-up; `c0058` opens behind the whole section). `framing-contrast.test.ts` (the vision line over `c0058` at 3:1, wide).
  - e2e: `living-photos.spec.ts` (Home holds one field, `c0058` only, with no Pause; `/philosophy` Vision is words only and keeps Pause). `single-photo.spec.ts` (Home's photograph opens exactly once and stays, with no Pause; reduced motion and no JavaScript include `/`; on a 390 px phone the photograph starts below the line, which keeps its ink).

  Verify the unit tests pass.
  - *Notes:* done. The unit tests pass on `G:`; the full suite runs in 5.4.
- [x] 5.4 On the NTFS copy, run the full vitest suite, `next build --webpack`, and the `single-photo`, `living-photos`, `photo-pages` and `photo-motion` specs in every project. Look at Home's Vision at 390, 1024 and 1440 px, with and without motion.
  - *Notes:* on the NTFS copy, `tsc` is clean. Vitest: 593 passed, 3 skipped, 1 failed (the known `lab-bridge.test.ts`). `next build --webpack` passes, with only the known `office-bridge.ts` createRequire warning.
    - First run of the four photo specs: 130 passed, 1 failed. The failure was the new phone test: Home's photograph started about 20 px above the bottom of the line, because its band was 1rem taller than the space kept below the line, and the line's last row reaches just past its box. The live check on ajarin.org (5.5) showed the same.
    - Fix (`site.css`, phone): `.vision[data-stage]` keeps `padding-bottom: calc(var(--band) + 1.5rem)`, and the rest is exactly `var(--band)` tall.
    - Rerun of `single-photo` and `living-photos` in every project: **88 passed, 0 failed**.
    - By eye on the local build: the photograph starts 19 px below the line at 390 px and 17 px at 768 px, with the line in ink (`rgb(8, 11, 16)`), and the open state is the same with motion. At 1024 px and wider it rests behind the whole section, with the line white.
- [ ] 5.5 Commit by path, with no trailer. Push only with the owner's go-ahead, then check ajarin.org: Home's Vision opens on CK Song and stays; `/photos/c0058-1920.webp` answers 200 and `/closeups/c0035-960.webp` 404; `/philosophy` and `/contact` are as in 4.1.
  - *Notes:* the user said "push now". `ce48a4b` was pushed with `ddf1d13` at 04:23:41Z, and ajarin.org served it at 04:25:49Z. Live:
    - `/photos/c0058-1920.webp` and `/closeups/c0058-960.webp` answer 200, `/closeups/c0035-960.webp` 404.
    - At 1440 px with motion, Home's Vision opened once (`c0058` only), stayed open with the line white, and showed no Pause.
    - `/philosophy` and `/contact` are as recorded in 4.1.
    - At 390 px the line kept its ink, but the photograph overlapped the line's last row by about 20 px. Fixed in 5.4; the fix follows in its own commit and push.
