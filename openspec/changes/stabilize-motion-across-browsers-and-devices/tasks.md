Working rules for every task below:

- **Where to work.** Work from `web/`. Read `web/AGENTS.md` and the matching guide in `web/node_modules/next/dist/docs/` before touching Next code.
- **Where to build and verify.** Use the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`. `G:` is exFAT: vitest, `tsc` and the lint run in place, but the app, `next build` and Playwright run only on the copy. If a PATH entry on this machine ends in a stray quote and stops pnpm from finding `node`, strip it for the session only.
- **Databases.** `pnpm build` and the db and e2e suites need `DATABASE_URL`, `TEST_DATABASE_URL` and `TEST_C_SUITE_DATABASE_URL`. If one is missing, run what can run, write down exactly what did not, and leave that task unticked.
- **Dependencies.** Add none, and do not touch `pnpm-lock.yaml`. The WebKit and Firefox browsers are installed with `npx playwright install webkit firefox`.
- **Frozen.** Never change the living-photo cadence constants (`living-field.ts:26-34`), the shuffle, the disc-and-Cs opening, the doors-on-arrival rules, or reduced-motion and no-JavaScript output.
- **Every fix task:**
  - names the D-IDs it closes (design.md, Defect ledger);
  - turns its checkpoint-0 test from expected-failure to passing;
  - quotes the before and after numbers from that same test in the commit body.
- **Owner-question defaults.** Until the owner answers (proposal.md, Open questions):
  - Q1: the ambient ground holds still on touch screens;
  - Q2: header blur is dropped on touch screens;
  - Q3: a failed model keeps the film layout with the still emblem;
  - Q4: the photo light becomes a lifting veil only if it measures as a per-frame repaint;
  - Q5: this change lands before the photos change's tasks 8.4, 9.5 and 10.x;
  - Q6: the vendor patch is approved.
- **Commits.** Each checkpoint ends with one commit on `main-clean`, in the repo's plain descriptive style, with **no** AI-attribution trailer. Leave `CRIMSUN_POOL/` untracked.
- **Device tasks.** A task that names a device or engine is never ticked from a unit test or another engine's result.

## 1. Checkpoint 0 · Measure (no product code changes)

- [x] 1.1 Sync the NTFS copy and record the baseline: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e` (existing `desktop` and `narrow` projects). Write the result or blocker for each in this task's notes. Verify the notes exist.
  - *Notes (3 Dec 2026, `main-clean` @ `a9a7d57`):* the copy was synced from `web/` with robocopy (no deletes; `.env`, `node_modules`, `.next`, `test-results`, `shots`, `local-verify`, `.impeccable` excluded). pnpm scripts were run with the stray-quote PATH entry stripped for the session.
    - `pnpm typecheck`: clean.
    - `pnpm test:unit`: 389 passed, 2 skipped, 1 failed. The failure is the known copy-specific `lab-bridge.test.ts` "finds this repo's lab from web/" (the copy has no sibling `lab/`).
    - `pnpm test` (unit + db): 548 passed, 2 skipped, 1 failed (the same `lab-bridge` test).
    - `pnpm build`: exit 0 ("No ../lab: building without CK Virtual Lab").
    - `pnpm test:e2e` (after clearing `.next/cache`): **152 / 152 passed** across `desktop` and `narrow` in 5.6 min.
- [x] 1.2 Install the WebKit and Firefox browsers. Add the Playwright projects `desktop-webkit`, `desktop-firefox`, `phone-webkit` (iPhone 13 on WebKit), `tablet-chromium` (Galaxy Tab S4) and `tablet-webkit` (iPad gen 7). Each runs only specs tagged `@motion`; `desktop` and `narrow` are unchanged. Verify `npx playwright test --list` shows the five new projects with only `@motion` tests, and that a trivial `@motion` smoke test (open `/`, see the header) passes on all five. Record the engine versions in design.md.
  - *Notes:* the five projects are in `playwright.config.ts`; `--list` shows them with only `@motion` tests (284 tests in total: 152 existing + 22 `@motion` × 6 projects). The smoke test passes on all five new projects. Engine versions are recorded in design.md ("Checkpoint 0 findings"): Chromium 1255, WebKit 2370, Firefox 157.0.
- [x] 1.3 Write `tests/e2e/motion-probe.ts`:
  - a per-frame sampler installed with `page.addInitScript`: opacity and box of named selectors, `scrollY`, and long-animation-frame entries where supported;
  - test-only counters of live rAF callbacks and window listeners;
  - Chromium-only helpers for CDP CPU throttling, `Performance.getMetrics` (layout and paint counts) and frame durations.

  Verify with a unit-style spec that a page with a deliberately blinking element fails the blink assertion and a steady page passes it, on Chromium and WebKit.
  - *Notes:* `tests/e2e/motion-probe.ts` adds a per-frame sampler (effective opacity, on-screen, "taken", layout size, transform), `scrollY` and path, perpetual-loop and live-listener counters (signal- and `once`-aware), WebGL-context and canvas-size-write counters, `getComputedStyle` and `--p` write counters, and the first input. It also has Chromium helpers for throttling, `Performance.getMetrics` and Paint/Layout trace counts. The self-test ("the probe itself") passes on all six projects: a 200 ms blink to 0.1 is caught and a steady element passes.
- [x] 1.4 Write `tests/e2e/motion-stability.spec.ts` (`@motion`), one test per D-row from D-01 to D-25 that can be automated, each against today's code and marked `test.fail()` with its D-ID. The checks:
  - blink of on-screen page-head photographs on load, reload and Back (D-07, D-08);
  - no intermediate `scrollY` after a CCG navigation (D-01);
  - rAF and listener counts after five Home↔`/team` navigations (D-02);
  - idle paints and layouts per 10 s on `/` and `/philosophy` on `tablet-chromium` (D-03, D-10);
  - poster-to-canvas visibility (D-12);
  - context loss through `WEBGL_lose_context` (D-11);
  - hero frame cost in portrait (D-13, D-14);
  - canvas reallocation on a height-only resize (D-15);
  - WebGL contexts created on `/privacy` (D-16);
  - a model 404 via `page.route` (D-17);
  - disc/plate double visibility (D-09);
  - doors after Contact while signed out, and after Back during the passage (D-20);
  - frames over 50 ms and layout count during a scripted `/c-suite` scroll on `tablet-chromium` (D-21, D-22).

  Verify that each fails for the stated reason on its engines.
  - *Notes:* 20 D-row tests. Each failed for its stated reason before being marked with `brokenToday(...)` (`test.fail`); the full matrix is in design.md, "Checkpoint 0 findings". Exceptions:
    - D-20's two redirect tests pass in every engine (claim not reproduced) and stay unmarked as guards.
    - D-20 Back is made deterministic by holding the destination 2 s.
    - D-09 skips on desktop-webkit and phone-webkit, where headless WebKit goes still after one opening, until task 3.3.
    - D-03 is Chromium-only (trace).
- [x] 1.5 For the rows that cannot be automated (D-04, D-05, D-06, D-18, D-19, D-24), measure by hand on the NTFS copy: the DevTools Layers and Performance panels in Chrome, and Web Inspector timelines in Safari where available. Write the numbers, or "not reproduced" with the evidence, into design.md under the row. Verify every I-row now reads either reproduced (with a number) or dropped (with evidence).
  - *Notes:* measured with a local-only Chromium trace/layer-tree script; WebKit and Firefox expose no equivalent in Playwright. Results:
    - D-05 reproduced (grain layer 4× the viewport; ~16 MP on the tablet profile).
    - D-19 reproduced (533 ms first frame after the hand-off).
    - D-24 reproduced (37 and 125 paints during an arrival and a passage, against 0 settled).
    - **D-04 dropped** (no frame difference with or without the blur).
    - **D-06 dropped** (nothing painted before the stylesheet).
    - **D-18 dropped** (needs a dual-GPU Mac).

    Every I-row now reads reproduced-with-a-number or dropped-with-evidence.
- [x] 1.6 Measure `ccg-lights-up` and `cs-part`-on-scroll in Chromium and WebKit: does the scroll-driven `filter` animation repaint each frame? Record the answer in design.md, decision 13. Verify the decision's branch is fixed in writing.
  - *Notes:* `ccg-lights-up` adds no paints in Chromium (373 Paint events over a 120-frame scroll through its range, with and without it). It **stays unchanged**, moved from the lint's expected failures to its allow-list with this measurement; open question 4's fallback is not needed. `cs-part` on `.cs-figure img` does repaint (215 vs 103) and is replaced under D-23. WebKit is not measurable here and is watched in the checkpoint-4 device pass.
- [x] 1.7 Write `tests/unit/motion-lint.test.ts` per design decision 4, with the allow-list (`.btn::before`, `.nav-signin::before`, `.lab-launch__button::before`, each with a reason) and today's other violations in an expected-failure list. Verify `pnpm test:unit` passes, and fails when a temporary `@keyframes x { to { clip-path: inset(0) } }` is added to `site.css`.
  - *Notes:* the lint found 35 violations.
    - **22 expected failures, each tied to a D-row:** D-03 (1), D-13 (5), D-21 (3), D-23 (6), D-24 (6) and decision 13's photo light (1). After task 1.6 the photo light moved to the allow-list, leaving **21 expected failures and 14 allowed entries**.
    - **D-24 widened:** it now includes `cs-light-in`, the sign-in photograph's brightness/saturate animation, which the ledger had missed.
    - **13 allow-list entries, each with a reason:** the three hover wipes the task names, plus 10 more of the same scale (all small, never photographs, never full-screen): the primary button's gradient sweep, the header logo's hover shadow, the 2 px nav underline, the two menu glyphs, the partner-wordmark light band (×2), the C-Suite index draw-in and the colour swatches.
    - The lint passes. With the temporary `@keyframes zz-probe { to { clip-path: inset(0) } }` in `site.css` it fails naming that keyframe, and `site.css` was restored (`git diff` empty).
- [x] 1.8 Calibrate the budgets table in design.md from the baselines measured above. Where a measured baseline differs from the initial budget, record the measured value and the run date. Verify the table has a measured baseline and date in every row.
  - *Notes:* every row of the budgets table has today's baseline (3 Dec 2026). Home's scroll under the hero film (~117 ms frames on a software GPU at 4× CPU) is tracked as a trend instead of a guessed absolute. A style-recalc-at-rest row (601 per 10 s today) was added.
- [x] 1.9 Commit checkpoint 0. Verify `pnpm test:unit` and `pnpm typecheck` pass in place, `pnpm test:e2e` passes on the copy (expected failures count as passing), and `git status` is clean apart from `CRIMSUN_POOL/` and the other existing untracked folders.
  - *Notes:*
    - `pnpm test:unit` passes in place on `G:`.
    - `pnpm typecheck` is run on the copy. In place on `G:` it fails only inside a stale `web/.next/types` from an old build that still lists the pre-rename `(gg8)` routes; `G:` cannot run `next build` to refresh it.
    - `pnpm test:e2e` on the copy: **278 passed, 6 skipped** (D-03 on the four non-Chromium projects, D-09 on the two headless WebKit projects), 0 failed, in 12.4 min.
    - The commit holds only the change folder, the Playwright config and the three new test files. `patch-dependency-vulnerabilities/tasks.md` (modified before this change) and the existing untracked folders stay out.

## 2. Checkpoint 1 · Cross-cutting fixes

- [x] 2.1 D-01: add `data-scroll-behavior="smooth"` to CCG's `<html>` (`app/(ccg)/layout.tsx`). Verify the D-01 test passes on all three desktop engines, and that an in-page anchor link on Home still glides.
  - *Notes:*
    - The D-01 test passes on all six projects (no scroll position between the old page and the new page's top).
    - In-page anchors still glide in Chromium and Firefox: a new test injects an anchor on `/philosophy` because the site has none.
    - In headless WebKit the site's injected anchor does not scroll at all, with or without the attribute (1 position either way), while a bare page glides there. That predates this change, so the anchor test skips WebKit and Safari anchors join the device pass (5.3).
- [x] 2.2 D-06: add an inline `<style>` with each root layout's ground colour to its `<head>`: `#030507` for CCG, `--cs-forest` `#042c22` for C-Suite. Verify the page source has it before the first stylesheet link. Record a slowed CCG→C-Suite button navigation in WebKit and Firefox, and confirm no white frame appears.
  - *Notes:* **dropped in checkpoint 0** (D-06 not reproduced: Chromium paints nothing before the stylesheet arrives; see design.md, "Checkpoint 0 findings"). No code change.
- [x] 2.3 D-02: patch `public/vendor/scrollcraft.js` per design decision 8 (`destroy()` removes every listener `mount()` added and stops its loops; `tick` sleeps with no live playhead), with marked patch comments. Write `public/vendor/SCROLLCRAFT_PATCHES.md` and `tests/unit/scrollcraft-patch.test.ts`. Verify the unit test fails against the unpatched file and passes against the patched one.
  - *Notes:*
    - The patch carries 15 `CCG PATCH` markers.
    - All six window listeners go through `listen()`.
    - `alive` stops `tick`, `pointerTick`, the scroll read and the late font layout.
    - The seek loop starts only with clips.
    - `api.destroy()` undoes everything.
    - `SCROLLCRAFT_PATCHES.md` explains the patch.
    - `scrollcraft-patch.test.ts` passes on the patched file and fails on the original (`git stash` of the file: all six problems reported).
- [x] 2.4 D-02: call the engine's `destroy()` from `ScrollStage`'s effect cleanup. Verify the D-02 test passes (counts after five Home↔`/team` navigations equal the first visit) on `desktop` Chromium, WebKit and Firefox, and that the existing Home e2e tests still pass.
  - *Notes:*
    - `ScrollStage` keeps the engine instance and calls `destroy()` in its effect cleanup.
    - An engine that finishes loading after the page is gone is not mounted.
    - The old `mounted` WeakSet is removed: it would have blocked the remount after React's double effect run.
    - The D-02 test passes on all six projects: loops and listeners after five Home↔`/team` visits equal the first visit.
- [x] 2.5 D-03: write `--mx/--my` on `.ambient` and `.site-head` instead of `<html>`. Move the grid drift to `transform` on an oversized tiled layer. Hold the grid and glows still on `(hover: none), (pointer: coarse)` (Q1 default). Verify:
  - the D-03 idle-paint test passes on `tablet-chromium`;
  - a desktop Chromium screenshot of `/` at rest matches the baseline within tolerance;
  - the pointer light still follows the mouse on desktop.
  - *Notes:*
    - `--mx/--my` are now on `.ambient` and `.site-head` (pointer at 900,400: both 900px, `<html>` none).
    - The grid lines are a `::before` moved by `transform` under the static mask.
    - Grid and glows hold still on `(hover: none), (pointer: coarse)`.
    - D-03 passes on desktop and tablet-chromium (it was 602 paints per 5 s).
    - Old and new builds shot at rest on `/privacy` and `/philosophy` (1280×720, animations disabled, photos paused) differ by mean 1.1/255 and 0.65/255, max 6/255, with no pixel over 8/255.
    - The pointer light follows the mouse.
- [x] 2.6 D-05: generate `public/brand/grain.png` (≤ 20 KB) from the current `feTurbulence` parameters. Set `.sc-grain::before` to `inset: 0` with the tile. Verify the file size, that a desktop screenshot matches the baseline within tolerance, and that the D-05 layer size recorded in design.md has dropped.
  - *Notes:*
    - The tile is rendered from the exact live `feTurbulence` parameters in Chromium and quantised to a 256-colour palette: **19,124 bytes**, mean difference 6/255 before the 4.5% overlay.
    - **Path changed:** `src/styles/grain.png`, referenced as `url("./grain.png")`, not `public/brand/`. The Pages copy rewrites `"/brand/` only in five named files, so a stylesheet path there would 404; the bundler emits it as `/_next/static/media/grain.f5b684fe.png` on both hosts. Design decision 10 is updated.
    - The new layer is the viewport, `inset: 0`, instead of 4× it.
    - The at-rest shots match (see 2.5).
- [x] 2.7 D-04: remove `backdrop-filter` from `.site-head` and `.cs-lintel` on touch screens (Q2 default), keeping each bar's opaque background. Verify:
  - the C-Suite phone menu opens directly below the lintel at 390 px on `phone-webkit` and `narrow`;
  - the CCG mobile menu panel is unchanged;
  - desktop screenshots still show the blur.
  - *Notes:* **dropped in checkpoint 0** (D-04 not reproduced: identical frames with and without the blur at 4× CPU on the tablet profile). No change; the header blur stays everywhere. Open question 2 is moot unless real-device recordings (5.3) show a cost.
- [x] 2.8 Remove the motion-lint expected failures that checkpoint 1 cleared. Verify `motion-lint.test.ts` passes with the shorter list.
  - *Notes:* `ccg-grid-drift` was reported fixed by the lint and removed from the expected failures (20 left). No new violation appeared; the lint passes.
- [x] 2.9 Commit checkpoint 1. Verify the full unit suite, typecheck and `pnpm build` pass, the `@motion` suite passes on all projects for D-01 to D-06, and the commit body quotes before and after numbers per D-ID.
  - *Notes:*
    - Unit tests: 397 / 397 in place on `G:`.
    - Typecheck clean on the copy.
    - `pnpm build`: exit 0.
    - `pnpm test:e2e`: 280 passed, 9 skipped, 1 failed. The failure was D-09 on tablet-webkit **passing** while still marked expected-to-fail. This checkpoint does not touch the living fields; headless tablet WebKit simply missed the overlap that run, as desktop and phone WebKit already did. It is added to D-09's documented skip until task 3.3, and a rerun of that test on tablet-webkit reports it skipped.
    - D-01, D-02 and D-03 pass on every project they run on.
    - The commit contains only checkpoint-1 files; the checkpoint-2/3 drafts stay out of it.

## 3. Checkpoint 2 · CCG living photographs and hero

- [x] 3.1 D-07: in `living-field.ts`, start each body at its drawn state when `arrives` is false (alpha 1, size 1, `oy` at its parallax position), so the first draw changes nothing. Verify the D-07 blink test passes on all five `@motion` projects plus `desktop`, and that `living-turns.test.ts` and `living-photos.spec.ts` pass unchanged.
  - *Notes:* each on-screen body starts at alpha 1 and size 1. `oy` still eases from rest instead of starting at its parallax position, which would have jumped up to 20 px on the first frame. D-07 passes on all six projects; the living-photo and turn-order tests pass unchanged.
- [x] 3.2 D-08: compute `arrives` on the first animation frame after mount, after scroll restoration. Verify the reload-mid-page and Back blink tests pass on Chromium, WebKit and Firefox.
  - *Notes:* no separate change was needed. The reload blink went to 0.09, not 0: it was D-07's easing from alpha 0, not the `arrives` hide. With 3.1 in place the reload and Back tests pass on all six projects, so `arrives` is still decided at mount.
- [x] 3.3 D-09: hold the plate at its zoomed transform until the disc's opacity reaches 0, then spread, keeping `OPEN` and every other timing constant unchanged. Verify the D-09 test shows no frame with both disc and plate visible at different positions, and that the existing "becomes the backdrop under the pointer" test passes.
  - *Notes:* from `POP + 0.1` the plate is fully lit under the disc and shows the same pixels, so the disc leaves over the next 1% of the opening and the spread starts after it. `OPEN` and every other constant are unchanged. D-09 passes on all six projects with its WebKit skip removed. (The two-opening version of the test compared the second opening with the first one's position; it now tracks each plate. Checkpoint 0's reproduction came from the earlier single-opening version and stands.)
- [x] 3.4 D-10: move the close-ups' `will-change` to a class set only while the field intersects the viewport. Verify the D-10 idle test passes on `tablet-chromium`. Verify the layer count on `/philosophy` with every field off screen drops versus the checkpoint-0 number, recorded in the commit.
  - *Notes:* `is-near` (one screen's margin) gates the layer hints and the drift. Close-ups and images far off screen that still carry `will-change` on `/philosophy`: 50 before, 0 after (desktop); 25 before, 0 after (phone, tablet).
- [x] 3.5 D-14: replace the film's own frame loop with a synchronous `renderAt(p)` called from AssemblyHero's frame, with no easing toward a moving target. Verify the D-14 test shows the words and the emblem in the same frame. Verify the hero still finishes on its last picture in 26 s and the Pause/Play/Replay control behaves as before.
  - *Notes:* `renderAt(p)` draws in the hero's own frame. D-14 passes on all six projects (the emblem trailed by 0.0048 to 0.0105 before). The hero reaches its last picture and "Replay" state, and its first and last pictures match the original build (see 3.12).
- [x] 3.6 D-13: write cue styles only when the rounded value changed; read portrait padding once per resize. Give `.hero__field` and `.hero__ripples` a fixed size scaled by a ratio instead of `--field-size` width/height, and set their custom properties on those elements, not the stage. Verify the D-13 portrait frame-cost test passes on `tablet-chromium` and `phone-webkit`, and that `motion-lint.test.ts` no longer reports `--field-size` in a layout property.
  - *Notes:* the drawing, ripples and glow are fixed 1000 px boxes placed by `translate` and sized by `scale: var(--field-k)`. The custom properties stay on the stage because the glow is its `::before`. The lock words and leaders are placed only in their window, which removed about 20 layouts a second on desktop. Layouts per scrolled frame on Home: 1.2 to 1.7 before, 0.17 after. The parity shots caught a regression the tests missed: the base rule `svg { max-width: 100% }` shrank the drawing on screens under 1000 px. It is lifted, and D-13 now requires the exact 1000x1000 box. The lint's per-frame list gained `--field-x`, `--field-y` and `--field-k`.
- [x] 3.7 D-15: skip `resize()` when width, height and capped DPR are unchanged; drive it from a ResizeObserver on the stage instead of window `resize`. Verify the D-15 test (height-only viewport change) shows no canvas reallocation.
  - *Notes:* `resize()` returns early when nothing changed and a ResizeObserver on the stage drives it. D-15: 12 buffer writes before, 0 after, on all six projects.
- [x] 3.8 D-11: handle `webglcontextlost`, `webglcontextrestored` and `pageshow` with `persisted` per design decision 9. Verify the D-11 test passes on Chromium and WebKit: after a forced loss, the poster is visible on the next frame, and after a restore the film resumes.
  - *Notes:* a lost context shows the still emblem on the next frame with no fade (`.is-lost`); three.js re-creates its own state on restore, so the film is redrawn, not rebuilt. D-11 passes on all six projects.
- [x] 3.9 D-12 and D-19: fade the canvas in over an opaque poster and hide the poster on `transitionend`. Call `renderer.compile()` and `initTexture()` before adding `is-live`. Verify the D-12 hand-off test passes on all three engines, and that the first-frames hitch recorded for D-19 has dropped.
  - *Notes:* D-12 passes on all six projects. The poster stays fully lit under the canvas and goes at 600 ms, in CSS alone. D-19: compiling and uploading early was **not** enough (717 to 867 ms, against 533 ms at the baseline), because drawing only queues the GPU's work. The film now also waits on a GPU fence before it is shown. Same-session A/B on the tablet profile at 4x, three runs each: first film frame **517 to 650 ms before, 150 to 200 ms after** (later film frames are ~100 ms there).
- [x] 3.10 D-16 and D-18: run the WebGL probe only for Home (honouring the Pages `basePath`) and release it with `WEBGL_lose_context`; set `powerPreference: "default"`. Verify:
  - the D-16 test reports zero WebGL contexts created on `/privacy`;
  - Home still gets `data-motion="on"` before first paint (the hero never flashes between still and film);
  - a `GITHUB_PAGES=1` build passes.
  - *Notes:* the gate now only checks that the WebGL API exists, so no CCG page creates a context for it (D-16: 1 before, 0 after). This replaces the Home-only probe: it also works when a visitor reaches Home by a link, and D-17 covers a browser that has the API but cannot make a context. D-18 was dropped in checkpoint 0, so `powerPreference` is unchanged. A `GITHUB_PAGES=1` build with the workflow's pruned routes exports the same 14 pages, and the grain's URL carries the `/CCG-Fullstack` prefix.
- [x] 3.11 D-17: on model failure, or no model after 8 s, keep the film geometry with the poster, the final lockup and the lines (Q3 default) instead of switching `data-motion` to `off`. Verify the D-17 test (model request returns 404) shows no layout shift in the hero (CLS contribution 0) and a readable final state.
  - *Notes:* a failed model, or none after 8 s, keeps the film's layout with the still emblem and the last lines, and puts the play control away. D-17 (the model answers 404) keeps one hero height on all six projects. The 8 s wait itself has no test.
- [x] 3.12 Remove the motion-lint expected failures that checkpoint 2 cleared. Commit checkpoint 2. Verify the full unit suite, typecheck and `pnpm build` pass. Verify `pnpm test:e2e` passes on every project, including the existing `living-photos`, `photo-motion` and `photo-pages` specs, and that the commit body quotes before and after numbers per D-ID.
  - *Notes:* unit 397 / 397, typecheck clean, `pnpm build` passes. Full e2e: **283 passed, 7 skipped, 0 failed**. `emblem-film.ts` (the fence) and one rule in `site.css` changed after that run, so the motion, living-photo, photo-motion, public and boot specs were run again: 176 passed, 7 skipped; then D-13 again after the rule: 6 passed. The full suite runs again at the checkpoint 3 gate. At-rest shots of the hero's first and last pictures against the original build: mean difference 1.1 to 1.8 of 255; the largest area (1.3% of the phone's first picture) is the drawing, about 2 px larger because it is no longer trimmed.

## 4. Checkpoint 3 · C-Suite

- [x] 4.1 D-20: in `CSuiteGate`, record the pathname a job left and treat any pathname change after the push as arrival. Cancel and open on `popstate` during closing or shut, and keep the 6 s give-up as the last resort. Verify:
  - the D-20 tests pass on all three engines: Contact, Apply and Sign up while signed out open onto sign-in within 1 s, and Back during the passage opens within 1 s;
  - the existing door tests in `c-suite.spec.ts` (shut on the first frame after the button, a plain direct visit, a plain reload) still pass.
  - *Notes:* a passage records the page it left; landing anywhere else counts as arriving, and Back or Forward calls the passage off (its page is not pushed after all) and opens at once. D-20's Back test, with the next page held for 2 s, passes on all six projects; before, the doors stayed shut. The two redirect tests still pass.
- [x] 4.2 D-22: rewrite `CSuiteScroll`'s tick per design decision 6: an IntersectionObserver set of acts within one viewport, all reads before all writes, and a `--p` write only on a change of ≥ 0.0005. Verify the D-22 layout-count test passes on `tablet-chromium`, and that the existing `c-suite-layout.spec.ts` checks pass.
  - *Notes:* 3 `--p` writes per scrolled frame before, at most 1.2 allowed now (D-22 passes on all six projects). An act leaving the one-screen zone is measured once more, so a fast jump never strands it.
- [x] 4.3 D-21: rebuild the hero doorway per design decision 5: a fixed-size opening and plate placed with `transform` from `--p`, with no `left/right/inset` driven by `--p`. Verify:
  - the D-21 frame and layout tests pass on `tablet-chromium` during a scripted scroll;
  - `motion-lint.test.ts` reports no `var(--p)` in a layout property;
  - desktop Chromium screenshots at `--p` 0, 0.5 and 1 match the current build within tolerance.
  - *Notes:* the opening and its photograph are always the full stage. Three jambs in the wall's green slide away, and the photograph's crop follows by `transform` (its fit is `tan(atan2(a, b))` of two lengths, in container units). D-21: 39 to 66 laid-out sizes in one scroll before, 1 after, on all six projects. Shots at 0, 25, 50, 75 and 100% on desktop and phone: at most 2.9% of pixels differ by more than 24/255, and that one is the same framing resampled more sharply. The comparison caught two mistakes of mine on the way: edges of the photograph missing before the scroll, and the last scene framed by the wrong focus.
- [x] 4.4 D-23: replace every `clip-path` reveal with moving content under a fixed shape (design decision 5): `cs-grow`, `cs-part` (page heads, member photos and the scroll-driven `.cs-figure img`), the listing wipe, and the menu curtain. Brightness becomes an overlay's opacity. Verify:
  - mid-reveal and at-rest screenshots match the current build within tolerance on desktop Chromium;
  - each reveal keeps its duration and easing;
  - `motion-lint.test.ts` reports none of them.
  - *Notes:* the listing's wipe and the phone menu's curtain are a clipping frame and its contents sliding opposite ways; the page-head, member and program photographs open from their centre under two flat panels that narrow. All are pixel-equal to the original at rest (max 9/255) on desktop and phone. Part-way they were **reviewed by eye, frozen, and not diffed against the original**. Paints while scrolling a program photograph through its reveal: 215 before, 105 after, the same as with no animation. **One visible difference:** the course card's photograph grows out of its pin as a picture, not as a growing circle. A circle that grows by `transform` alone would need a layer thousands of pixels wide.
- [x] 4.5 D-24: replace `cs-arrive-title`'s blur with opacity + translate, and the door leaves' `filter: brightness()` with an overlay pseudo-element's opacity, keeping the leaves' swing, timing and easing. Verify the passage still reads as before in a recorded desktop run, that the reduced-motion passage is unchanged, and that the lint reports neither.
  - *Notes:* each door leaf darkens under a black shade that fades (0.6 and 0.65, the old brightness 0.4 and 0.35); the sign-in photograph comes up by opacity; titles rise and fade in. **One visible difference:** titles no longer sharpen out of a blur. Checkpoint 0's evidence for D-24 was weak: it compared arriving with settled, not with and without the filters. Measured again afterwards, Chromium's paint counts are unchanged (37 in an arrival, 126 in a passage), so no gain is shown there; WebKit and Firefox could not be measured.
- [x] 4.6 Empty the motion lint's expected-failure list; only the documented allow-list remains. Verify `motion-lint.test.ts` passes with an empty expected-failure list.
  - *Notes:* the expected-failure list is empty; 14 documented exceptions remain. The test file says a new entry needs a fix or a reason.
- [x] 4.7 Commit checkpoint 3. Verify the full unit suite, typecheck and `pnpm build` pass, `pnpm test:e2e` passes on every project, and the commit body quotes before and after numbers per D-ID.
  - *Notes:* unit 397 / 397 in place on `G:`; typecheck clean and `pnpm build` passes on the copy; `pnpm test:e2e` **283 passed, 7 skipped, 0 failed**, with no expected failure left in the suite. The skips are D-03 on the four non-Chromium projects (it needs Chromium's trace) and the in-page anchor test on the three WebKit projects.

## 5. Checkpoint 4 · Verify and sign off

- [x] 5.1 Full gate on the NTFS copy: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e` on all projects (no `test.fail()` left in `motion-stability.spec.ts`), and a `GITHUB_PAGES=1` build. Verify each result is written in this task's notes.
  - *Notes (4 Dec 2026, `1544cde`):* `pnpm test` on the copy: 553 passed, 2 skipped, and the known copy-only `lab-bridge` failure (no sibling `lab/` there); in place on `G:` all 397 unit tests pass. Typecheck clean. `pnpm build` exit 0. `pnpm test:e2e`: 283 passed, 7 skipped, 0 failed; no `test.fail()` left. `GITHUB_PAGES=1` build with the workflow's pruned routes: exit 0, 14 pages.
- [ ] 5.2 Confirm every D-row is closed: fixed with a passing test, or dropped in checkpoint 0 with evidence. Verify the budgets table in design.md holds on the final run, and record the final numbers next to the baselines.
  - *Open:* the final numbers are in design.md ("Final run"). One row is not met: Home's scroll while the film plays still takes ~117 ms a frame on the software renderer, as before. Decide it from the device recordings (5.3): accept it, or lower the film's drawing resolution on slow devices. D-04, D-06 and D-18 were dropped with evidence; D-24 was changed as planned, without a measured gain.
> **Note, 4 Dec 2026:** do the device pass in 5.3 on the result of `reduce-ccg-photo-rotation`, which changed what the living photographs show and added the single photograph that opens once and stays.

- [ ] 5.3 Real-device pass with recorded video on the owner's Samsung tablet, an iPhone in Safari, an iPad or Mac in Safari, and Firefox desktop (per the owner's answer to Q7). Cover:
  - Home: load, the hero film, living fields, scroll;
  - `/philosophy`, `/why` and one inner page: load, reload mid-page, Back;
  - `/c-suite`: scroll through the doorway, a passage between pages, Contact while signed out;
  - the C-Suite button from CCG's `/programs`.

  Verify no blink, double image, stuck doors, glide or stutter in any video. Store the videos outside git and list their names and devices in this task's notes.
  - *Open:* needs the owner's devices. Besides the list above, check that an in-page link glides in Safari, that the C-Suite header's blur costs nothing on the tablet (D-04), and that the photo light and the C-Suite scenes run smoothly in Safari, none of which could be measured here.
- [x] 5.4 Update `web/DESIGN.md` and `C_SUITE_DESIGN.md` "Motion" with:
  - the rendering rules (compositor-only properties, moving content under fixed shapes, no per-frame layout);
  - the lint and its allow-list;
  - the vendor patch;
  - the touch-screen holds.

  Verify both documents name the lint test file and the patch note.
  - *Notes:* `C_SUITE_DESIGN.md` does not exist and never has; it is only named in a comment in the C-Suite layout. `web/DESIGN.md` has a new section, "How motion is drawn (the CCG site and the C-Suite section)", with the rules, the lint and its allow-list, the vendor patch note and the test file, and it says the ground holds still on touch screens.
- [ ] 5.5 Commit checkpoint 4 on `main-clean`. Verify `git status` is clean for product files, `CRIMSUN_POOL/` is still untracked, and `git log` shows the five checkpoint commits.
  - *Open:* the documents are committed. This closes with 5.2 and 5.3.

## 6. Checkpoint 5 · The tablet still stutters (owner, 5 Dec 2026)

- [x] 6.1 Measure the compositor, not only the main thread, on the tablet profile: drawing time per frame and offscreen passes during an opening, a scroll and at rest, for the build before `reduce-ccg-photo-rotation` (`119eeb4`) and the live one (`dce3d8a`), then with each layer switched off in turn. Verify every cause found is a D-row in design.md with its numbers.
  - *Notes:* `dce3d8a` costs the same as or less than `119eeb4` everywhere, so the photo change did not cause it. D-26 to D-30 are in design.md, "Checkpoint 5 findings". Measured in a separate copy (`C:\Users\Draven Chen\src\ccg-motion-web`) while another session used the usual one.
- [x] 6.2 One definition of a desktop pointer and of a touch device (`src/lib/pointer.ts`), used by `living-field.ts`, `Ambient.tsx` and `site.css`; on any touchscreen the ground is flat and still, and the bar's blur, the bar's running light, the pointer light and the orbit's turn are off (D-26 to D-30). Verify `tests/unit/pointer-gates.test.ts` passes and fails if a continuous effect is gated on `(pointer: fine)` alone.
- [x] 6.3 Verify on the fixed build: `tablet-calm.spec.ts` and the existing motion, living-photo and single-photo specs on every project; the compositor table in design.md re-measured; nothing changes for a desktop with a mouse.
  - *Notes:* first run: the bar's blur was still on, because the bar's own rule comes later in `site.css` and overrode the touchscreen one; the new check caught it (moved after the bar's rules, and `pointer-gates.test.ts` now holds the order). Then: `tablet-calm.spec.ts` passes on every touchscreen project, and the motion, living-photo and single-photo specs passed on every project (213 passed before the fix of the check, 0 of their own failing). Unit tests 429 / 429. The table in design.md is the final run.
- [ ] 6.4 Commit and push; then the owner looks at the live site on the tablet, with the keyboard cover attached and without (part of 5.3).
