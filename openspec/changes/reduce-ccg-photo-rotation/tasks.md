Working rules for every task below:

- **Where to work.** Work from `web/`. Read `web/AGENTS.md` and the matching guide in `web/node_modules/next/dist/docs/` before touching Next code.
- **Where to verify.** `G:` is exFAT: vitest, `tsc` and lint run in place. `next build` and Playwright run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`, synced from `web/`. If a check cannot run, write down why and leave the task unticked.
- **Frozen.** The opening's keyframes and every timing constant in `living-field.ts`; the six close-ups of "The forces on a CEO" and which of them open; the C-Suite pages.
- **Motion.** Animate only `transform` and `opacity` (`tests/unit/motion-lint.test.ts`).
- **Tests.** Where a test encodes an old rule, rewrite it to the new rule. Never loosen it.
- **Commits.** One per checkpoint on `main-clean`, in plain descriptive sentences, with **no** AI-attribution trailer. Stage by path, never `git add -A`. `CRIMSUN_POOL/` and `Assets/` stay untracked.
- **Dependencies.** Add none.

## 1. Checkpoint 0 · Pin the starting point

- [ ] 1.1 Sync the NTFS copy and run `pnpm test`, `pnpm typecheck` and `pnpm build`, plus the existing photo and motion Playwright specs. Verify the results, or each blocker, are written in this task's notes.
- [ ] 1.2 Record, from the running code, which close-ups `why-forces` holds and which of them can open. Verify a unit test pins that list and passes today.
- [ ] 1.3 Take "before" screenshots of every CCG page at 390, 1024 and 1440 px, outside the repo. Verify one set per page and width exists.
- [ ] 1.4 Add `src/content/photo-brief.json` (design, "Photo brief" and "What the owner asked to remove") and `tests/unit/photo-brief.test.ts`. Verify the test fails today, listing the fields, strips and panel that do not match.

## 2. Checkpoint 1 · Photographs

- [ ] 2.1 Make both folder lookups name the December download folders and fail loudly if one is missing (R-10). Verify the ledger test and `build-photos.py` still resolve the December set with `Assets/Updated Format` present.
- [ ] 2.2 Add `frame-crops.json` with the two owner crops; apply it in `build-photos.py` and `photos.ts`. Verify a unit test shows `c0070` and `c0078` published at the cropped shape, and compare both by eye with the supplied files.
- [ ] 2.3 Register the four new photographs (`n0001` to `n0004`) with source paths, descriptions, focal regions and confirmed consent, and find close-up sources through the ledger instead of the file-name pattern (R-9). Verify the sidecar test covers them.
- [ ] 2.4 Update the ledger to design decision 9: `page: "fields"`, 29 still places, 15 field-only, 45 held back with reasons. Verify the rewritten ledger test accounts for all 89 frames.
- [ ] 2.5 Publish tall field frames at 1440 px and source width, mark frames under 1600 px `reach: "side"`, and make `backdropOf()` follow the ledger (R-1). Verify a unit test shows every photograph in the brief's fields can open, and the list from 1.2 is unchanged.
- [ ] 2.6 Choose close-up crops for every photograph in the brief, rebuild, and delete unused crops and files. Verify by eye that no face is cut in any new close-up, that "are all used" passes, that only expected files changed, that the published set is under 25 MB, and that no original is staged.

## 3. Checkpoint 2 · One photograph opens once and stays

- [ ] 3.1 Render `.living__rest` from `LivingPhotos` for one-photograph fields, with CSS alone deciding whether it shows at first paint (R-6, R-7). Verify with reduced motion, and with JavaScript off, that the photograph is the background, its close-up is hidden and the text has its over-photograph colours.
- [ ] 3.2 Add the `waiting`, `opening` and `settled` states to `createField()`, with the hand-off, the mid-opening exit, the slow-device swell, Pause behaviour, retry and teardown of design decision 3 (R-2 to R-5). Verify unit tests cover the mapping from count to behaviour, and that no keyframe or timing constant changed in the diff.
- [ ] 3.3 Offer Pause only on fields of two or more. Verify `/contact` shows none and `/philosophy` shows three.
- [ ] 3.4 Write e2e tests, tagged `@motion`, for every scenario of "A single photograph opens once and stays". Verify they pass in all Playwright projects.
- [ ] 3.5 Extend the motion probe checks. Verify that at the hand-off there is no blink, no second copy and no change of box, and that a settled field schedules no frame or timer, paints nothing in 5 s and holds no layer hint.

## 4. Checkpoint 3 · Pages

- [ ] 4.1 Add layouts for one, two and four photographs, larger the fewer there are, with 960 px close-up files to match, and make `PageHead`'s field optional (R-8). Verify no close-up lies on the words at 390, 768, 1024, 1440 and 1920 px, that one or two span at least 60% of the free width, and that close-up size falls as the count rises.
- [ ] 4.2 Apply the brief to Home: two photographs in the vision section with its new height (R-13), no photograph and no spare padding in "The job of a CEO", `c0035` in the benefits band. Verify by screenshot at 390 and 1440 px and by the brief test.
- [ ] 4.3 Apply the brief to `/philosophy`, including the new benefits field, and remove its three dinner photographs. Verify by screenshot and by the brief test.
- [ ] 4.4 Apply the brief to `/why`: type-only opening and last section, the research pair, the strip without `c0042`, no seminar-room photograph between sections. Verify "The forces on a CEO" matches its "before" screenshot at rest.
- [ ] 4.5 Apply the brief to `/programs`, the three detail pages, `/contact`, `/locations`, `/coach` and `/team` (portraits only), and remove the strips and the gallery. Verify by screenshot that no empty gap is left where a strip stood, and by the brief test.
- [ ] 4.6 Give `reach: "side"` photographs their place beside the words. Verify on `/philosophy` Values and `/locations` at 1440 px that enlargement is at most 1.1 with no hard edge, and that they fill the section at 390 px.
- [ ] 4.7 Set the veils for permanent reading and extend `framing-contrast.test.ts` to every photograph that can open behind words (R-12). Verify 4.5:1 for body text and 3:1 for large text.
- [ ] 4.8 Replace the closing panel's pool with one photograph on Home and the nine inner pages. Verify e2e that all ten show `c0025`, and that the four faces are inside the panel at 390, 1024 and 1440 px.
- [ ] 4.9 Rewrite the remaining tests that encode the old rules (R-14), moving the rotating-field and motion checks from Home's removed field to "The forces on a CEO" and `/philosophy`'s opening. Verify each changed assertion states a rule from the spec.
- [ ] 4.10 Delete the orphans of design decision 11. Verify a search finds no reference to them, and that `pnpm typecheck` and `pnpm test` pass.
- [ ] 4.11 Take "after" screenshots of every changed section, at rest and opened, at 390, 1024 and 1440 px. Compare them with "before" and fix what looks wrong: cropped faces, empty halves, unreadable words, hard edges. Verify the list of what was found and fixed is in this task's notes.

## 5. Checkpoint 4 · Verify, document, push

- [ ] 5.1 Update DESIGN.md ("Living photograph fields", "Photography") and PRODUCT.md (photographs). Verify neither still describes a removed field, strip, pool or the 85-frame rule.
- [ ] 5.2 Note in `update-ccg-site-photos-testimonials-programs` (8.4, 9.5, 10.x) and `stabilize-motion-across-browsers-and-devices` (5.3) that this change replaces the photographs they review. Verify both notes exist and no checkbox there was ticked.
- [ ] 5.3 Run the full gate on the NTFS copy: `pnpm test`, `pnpm typecheck`, `pnpm build`, every Playwright project, the `GITHUB_PAGES=1` build and the byte and layout-shift budgets. Verify all are green, or that each failure is shown to exist on the baseline from 1.1.
- [ ] 5.4 Confirm every checkpoint is committed. Verify `git status` is clean for product files and no unrelated file was committed.
- [ ] 5.5 Push to `main-clean` (the owner asked for this on 4 Dec 2026). Verify the Hostinger build succeeds, and that the live Home, `/philosophy`, `/why`, a program page, `/locations` and `/contact` show the new photographs.
- [ ] 5.6 The owner looks at the live site on their Samsung tablet. Leave this open until they have; an emulator does not count. Verify their findings are recorded here.
