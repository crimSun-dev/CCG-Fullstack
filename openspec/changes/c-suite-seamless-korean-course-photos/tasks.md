Working rules for every task below:

- **Where to work.** Work from `web/`. Read `web/AGENTS.md` and the matching guide in `web/node_modules/next/dist/docs/` before touching Next code.
- **Where to verify.** `G:` is exFAT: vitest, `tsc` and lint run in place. `next build` and Playwright run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`, synced from `web/`. If a check cannot run, write down why and leave the task unticked.
- **Do not run `scripts/build-photos.py` before 1.2 is done** (design S-1).
- **Frozen.** Both membership listings, the gate, the doors, the pan, the course map, all copy, every CCG page, and the photographs in Learn, Connect, Play, On the course, The guest experience and sign-in.
- **Photographs.** Never publish any part of `s0157`. Never enlarge, AI-sharpen or generate one.
- **Motion.** Animate only `transform` and `opacity`. No `stroke-dashoffset`, though the lint does not catch it.
- **Tests.** Where a test encodes an old rule, rewrite it to the new rule. Never loosen it.
- **Commits.** One per checkpoint on `main-clean`, in plain descriptive sentences, with **no** AI-attribution trailer. Stage by path, never `git add -A`. `CRIMSUN_POOL/` and `Assets/` stay untracked.
- **Dependencies.** Add none.

## 1. Checkpoint 0 · Safe ground

- [x] 1.1 Confirm `git status` shows no uncommitted photo work from another session under `web/`. If there is some, stop and say so. Verify the result is in this task's notes.
  - *Notes (4 Dec 2026):* clean at the start (`42414f3`). At 23:47 another session began editing `photos.ts`, `photo-brief.json`, `photo-ledger.test.ts`, `site.css` and DESIGN.md (the `/why` strip) and building on the NTFS copy. It committed `dce3d8a` at 23:56; the tree is clean again but for 1.3, and work resumed there.
- [x] 1.2 Copy the seven files of `Assets/Updated Format/C-Suite/Korean Golf` back into the December `C-Suite` folder, leaving the owner's folder as it is. Verify each pair has the same hash and `photo-ledger.test.ts` passes.
  - *Notes:* seven copied, SHA-256 equal in every pair, 45 files there again. Ledger test 18 of 18.
- [x] 1.3 Make `build-photos.py` resolve every source it needs before it deletes anything, and exit naming what is missing. Verify with one source renamed for the test: it exits with an error, `git status` shows no published file changed, and the name is restored.
  - *Notes:* `check_sources()`. With `WA0147` moved away it exited 1, named `s0147`, and changed no published file. The file is back.
- [x] 1.4 Sync the NTFS copy and run `pnpm test`, `pnpm typecheck`, `pnpm build` and the C-Suite and motion Playwright specs. Verify the results, or each blocker, are in this task's notes as the baseline.
  - *Notes (`dce3d8a`):* typecheck clean; 563 unit and db tests passed, 3 skipped, 1 failed (`lab-bridge.test.ts`, which needs a sibling `lab/` the copy does not have); `c-suite`, `c-suite-layout` and `motion-stability` specs in all projects 176 passed, 7 skipped. Built with `next build --webpack`, not `pnpm build`: the rest of that script migrates and seeds whatever database `.env` names.
- [x] 1.5 Take "before" screenshots of `/c-suite`, `/c-suite/program`, `/c-suite/membership` and `/c-suite/sign-in` at 390, 768, 1024 and 1440 px, outside the repo. Verify one set per page and width exists.
  - *Notes:* 16 full pages, at rest with reduced motion, in this session's scratch folder (`before/`).
- [x] 1.6 Run `/impeccable critique` on the C-Suite Home and Program as they are. Verify it is a full two-assessment run, with the scores and any P0 and P1 in this task's notes.
  - *Notes:* dual-agent run on the build of `dce3d8a`. Home 19/28 (68%), Program 18/28 (64%); heuristics 7, 9 and 10 n/a. P1 on both: the gold plaque's text is ivory on gold, 1.93:1, because `.c-suite a { color: inherit }` beats `.cs-plaque` (older than this change). P1 Home: the row of three does not show the group. P1 Program: photographs do not show their claims. Detector also found Home scrolling 8px sideways at 390 and 768 (`.cs-wipe`) and seven text margins computing to 0. Snapshots in `web/.impeccable/critique/` (17-20-12Z).

## 2. Checkpoint 1 · Photographs

- [x] 2.1 Add `src/content/c-suite-views.json` with the eight views of design "Photo brief" and a typed reader in `photos.ts`, including `page: "views"` and revisions for views (S-2). Verify unit tests: every box and landing point is inside its frame or view, no frame stands twice on a page counting views and whole frames, and every view has a description.
  - *Notes:* `c-suite-views.json`, `c-suite-views.ts`, `tests/unit/c-suite-views.test.ts`; `photo-revisions.json` has `views`.
- [x] 2.2 Tune the boxes and landing points by eye at 100%. Verify no club name, logo, sign or banner is readable in the six, every ball lands on grass and the last in the cup, and `program-course` and `program-guests` match the "before" screenshots' crops.
  - *Notes:* boxes kept as designed. Landing points moved onto grass: masterclass 0.6, 0.485 (was on a bunker), tee 0.55, 0.64 and fairway 0.56, 0.68 (clear of the faded bottom). No name, logo or banner readable at 100% in the six; the club buildings in `program-opening` and `program-masterclass` carry no lettering.
- [x] 2.3 Build the views in `build-photos.py` (decision 2), with provenance files and edges measured on the view. Verify `photo-sidecars.test.ts` and `photo-files.test.ts` cover them, and record the quality chosen and the bytes per width.
  - *Notes:* `build_views()`, WebP quality 82. Largest file per view: 495, 421, 436, 742, 637, 429, 530 and 431 KB (1280 px: 224 to 428 KB). Published set 19.0 MB of 25 MB.
- [x] 2.4 Update the ledger and `photos-held-back.json` (decision 7), and rewrite the slot list and the "publishes files" rules in `photo-ledger.test.ts`. Verify all 89 frames are accounted for, and that a test fails if any published file's source is `s0157`.
  - *Notes:* views only: `s0143`, `s0145`, `s0151`, `s0155`; held back with the owner's reason: `s0107`, `s0115`, `s0129`, `s0131`, `s0141`; `s0157`'s reason now says what it shows. Tests fail on any file whose source is one of those six.
- [x] 2.5 Place the views on Home and Program through a `View` component beside `Shot`, with `data-photo` and `data-view`, the right `sizes`, and the old frames gone. Commit with 2.1 to 2.4. Verify the file diff holds only the expected files, no original is staged, the published set is under 25 MB, and the C-Suite layout spec passes with each page's frames read from both records.
  - *Notes:* `View` beside `Shot`. Diff: 8 views added, 8 whole frames removed, nothing else under `public/`. `c-suite-layout.spec.ts` reads frames through `framesOnPage()`.

## 3. Checkpoint 2 · Edges

- [x] 3.1 Add the dissolving edge to `c-suite.css` and set its four lengths from the measured edges (decision 3). Verify a unit test of the rule, including a dark side and a bright sky.
  - *Notes:* `.cs-dissolve` in `c-suite.css`; `fadeFor()` tested at a dark side, mid and bright sky.
- [x] 3.2 Apply it to Home's large photograph and Program's four, removing their hairlines, padding, `min-height` and `--edge` inset together (S-3, S-4). Verify no straight edge at 390, 768, 1024 and 1440 px, and that each slot keeps its view's shape, so landing points stay true.
  - *Notes:* seen at 1440 and 390 on the new build: no straight edge; each figure has its view's shape.
- [x] 3.3 Build the row of three: overlap, stacking order, no drop, and one column at ≤ 960 px (decision 4). Verify at all four widths that neighbours blend and the page does not scroll sideways.
  - *Notes:* 13% overlap, earlier above later, one column at ≤ 960 px. No sideways scroll from the row.
- [ ] 3.4 Soften the pillar photographs inside their cards and re-measure their focal regions to the faces (S-10). Verify by eye against "before" that every face is as clear, and that the pan and cards are unchanged.
  - *Notes:* fades 4% at the sides, 7% top, 20% bottom into the card; faces unchanged against the before shots. Not ticked: the focal regions were not re-measured. They set where each pillar photograph is cropped, so re-measuring them would move pictures the owner asked to keep as they are. Waiting for the owner.
- [x] 3.5 Dissolve the sign-in photograph and remove its outlines and gradient. Verify at 390 and 1440 px, and that the form is untouched.
  - *Notes:* no outlines or gradient left; the form is untouched.
- [x] 3.6 Add an e2e check that the named photographs have no border, outline, shadow or padding and carry a mask, and that the listings, map cards and gate carry none. Verify the membership listings match "before" in a screenshot comparison at rest.
  - *Notes:* `course-shots.spec.ts`, "photographs without a frame have no edge". It covers the dissolved photographs on Home, Program and sign-in, the framed listing on Home and Membership, and a new test that opens a course-map card and checks that neither the card nor the gate carries a mask. The sign-in exception was removed: the 40 px it found was the form column's padding, not a frame, so the check now reads the photograph itself. Membership at rest compared with "before" at 390/768/1024/1440: no pixel differs by more than 16 of 255.

## 4. Checkpoint 3 · The shot

- [ ] 4.1 Build the overlay for one photograph on the real page and measure it in Chromium, WebKit and Firefox at DPR 2: layer sizes, paints and layouts during the opening. Verify no per-frame paint of the photograph and no layer laid out over twice its size. If an engine fails, use the fallback in design "Risks" and record why.
  - *Notes:* Layer boxes: no moving part is laid out over 2× its photograph in any project; this ran in all seven, including iPad (DPR 2) and iPhone (DPR 3). Chromium trace during an opening: 0 paints of the photograph's own node. What did paint was the document, the sheet twice as its layer was made, and the index links' own entrance. There are 4 or fewer layouts, and 0 paints in 5 s at rest. Not ticked: WebKit and Firefox expose no paint or layout counts to Playwright, so paints there and a Chromium run at DPR 2 were not measured. No engine failed, so the fallback was not needed.
- [x] 4.2 Run `/impeccable animate` with decision 5 as the motion thesis, and finish the ball, line, ring and opening. Verify `motion-lint.test.ts` passes with no new exception, and that frames at equal steps show the ball on its line throughout.
  - *Notes:* `motion-lint.test.ts` passes with no new exception: only transform and opacity animate, the line is a two-slide wipe, and there is no `stroke-dashoffset`. At 21 equal steps the ball stays within 2 px of the drawn curve. The finish came from 4.8's review: an end scale for each view, an easing that uncovers evenly, a row whose later lines clear the overlap, and Program's wait for the doors.
- [x] 4.3 Add the trigger with its `armed`, `flying` and `done` states, sharing `whenGateOpen` (decision 6). Remove `data-in` and the panels from the six. Verify unit tests of the state changes, including a failed image and a figure already on screen.
  - *Notes:* `lib/course-shots.ts`, with states none → armed → ready → flying → done. Only figures wholly below the screen are armed. A failed or slow image (over 3 s) goes straight to done. `whenDoorsOpen` lives in `lib/c-suite-doors.ts` and is shared with `CSuiteScroll`. The six lost `data-in` and their panels. Covered by unit tests in `course-shots.test.ts` and by the e2e "on screen is never hidden" and "cannot load".
- [x] 4.4 Open Program's first photograph on arrival with CSS alone, held by the doors. Verify it is fully shown within 3 s with the page's script files blocked.
  - *Notes:* CSS under `html.cs-live`, paused by the gate rule. The ball is struck `ARRIVAL_WAIT` (900 ms) after gate-clear, so the doors have stopped. With the page's script files blocked, every photograph is plain within 3 s (e2e).
- [x] 4.5 Play the row as one group side by side, and singly in one column. Verify that only one ball is in the air at any moment at 1440 px, and that at 390 px each waits until it is on screen.
  - *Notes:* at 1440 px the rAF sampler sees at most one ball in the air and the order tee → fairway → cup. At 390 px they form one column, the cup stays armed until it is reached, and there is no sideways scroll. In WebKit a finished, filled animation reports progress 0.9999999, so the sampler treats anything within 0.001 of either end as on the ground. That was the one failure in the full run, and it passes 3/3 in four projects since.
- [x] 4.6 Write e2e tests, tagged `@motion`, for every scenario of "A Korean course photograph opens from a golf shot, once". Verify they pass in all Playwright projects.
  - *Notes:* `tests/e2e/course-shots.spec.ts`. The full run of the shot and layout specs in all seven projects gave 88 passed, 11 skipped and 1 failed (4.5's WebKit progress reading, since fixed). The skips are the CDP-only measures outside Chromium and the side-by-side row on phones.
- [x] 4.7 Extend the motion probe checks to both pages. Verify no blink, no layout shift and no change of box during an opening, and that once all are done nothing schedules a frame or timer, paints in 5 s, or holds a layer hint.
  - *Notes:* the motion probe on Home finds no blink and one laid-out size for the figure during an opening. Once all are done there is no frame loop, no animation left on a shot, no `will-change` on any view (new check), and 0 paints in 5 s (Chromium). Program's opening runs 4 or fewer layouts while it opens. Paints and layouts are Chromium-only measures.
- [x] 4.8 Capture normal and reduced motion for the large photograph, the row and the Program opening, and send them to the motion reviewer as `animate` requires. Verify its verdict and each fix are in this task's notes.
  - *Notes:* The bundled motion-capture could not scroll or wait for the doors, so a CDP screencast was used: every drawn frame with its own timestamp, and t0 taken from the page's own log. It covered normal, reduced and the Galaxy Tab S4 touch profile.
    - Round 1 verdict: **recapture**, with two defects proven:
      - **B1:** in the row, the tee's opening sheet hid the first leg of the fairway's line. Fixed: in the wide row, a later ball is struck from just past the 13% overlap, and one column resets this.
      - **B2:** Program's ball flew while the doors were still parting. Fixed: `ARRIVAL_WAIT` = 900 ms after gate-clear, set as `--wait` by `View`, and the e2e now holds the ball until the doors stop.
      - **B3** (provisional): the 1.1 s opening was visible for about 200 ms. Fixed: the end scale comes from the farthest visible corner (`openTo`, about 80–84 against 180), and the easing changed to `cubic-bezier(0, 0.3, 0.7, 0.5)`, chosen by simulating the mask-weighted reveal. The picture now uncovers evenly from 700 to about 1600 ms.
    - Round 2 verdict: **ship**. B1, B2 and B3 are resolved, A1–A5 are closed, and no regressions were found. Scope: Chromium and an emulated tablet only.
    - The reviewer suspected a snap at `done` on home-value. Checked in the same page: the frame at +1840 ms and the frame after `done` are identical (0 pixels differ).
    - Open for the owner: DESIGN.md gives touchscreens "still close-ups". The shot is a one-off entrance and still plays on touch devices. A check on the real tablet stays with 5.10.

## 5. Checkpoint 4 · Polish, verify, hand over

- [x] 5.1 Re-run `/impeccable critique` on Home and Program, fix every P0 and P1, then run `/impeccable polish` on both and on sign-in. Verify the score is no lower than in 1.6, with no P0 or P1 left, and that nothing frozen changed.
  - *Notes (5 Dec 2026):* Dual-agent critique. Home scores 23/32 (72%) against the baseline 19/28 (68%), and Program 21/32 (66%) against 18/28 (64%). Items 7 and 10 are n/a; snapshots are in `web/.impeccable/critique/`.
    - **P1, the plaques at 1.93:1:** fixed. The link and paragraph resets are now `:where(.c-suite)`, so the plaques read forest on gold at 7.1:1. This also brings back seven zeroed margins, and the header's sign-in link shows its gold.
    - **P1, the row has no words:** fixed with the owner's choice of Concept · Discussion · Co-creation, the closing's own words, as figcaptions under the row.
    - **P2, uncaptioned Korean views:** the owner's line, "Course photographs: Korea. Venue to be confirmed.", sits under Home's large photograph and Program's opening.
    - **Polish,** scope "fixes with no new words", as the owner chose:
      - the index links' border is now stronger than the tags';
      - one step-number style (course 01–03 → 1–3);
      - the step rules finish once the list is on screen;
      - 44 px targets for "See the program", the footer contact link and the map filters (on touch);
      - the listing button now puts "Sign up" in the large face, as the hero's does.
    - **Not changed:** the tags stay boxed. Their separators are hidden on purpose by a later rule, so the critique's reading of the CSS comment was wrong. Sign-in changed only through the shared link fix.
    - **Checks:** no P0 or P1 is left. Membership photographs are unchanged. 436 unit tests pass, and 96 browser tests pass on desktop and narrow (3 skipped). A fresh re-score was not run.
- [x] 5.2 Delete the orphans of decision 9. Verify a search finds no use of the removed files, classes or keyframes, and that `pnpm typecheck` and `pnpm test` pass.
  - *Notes:* The removed frames' whole files were deleted in `4eed357`, and their hairline, padding, `object-position`, `--edge`, `cs-value__strip` and `cs-frame-in` rules went with them. A search of `src` and `tests` finds no use of s0107, s0115, s0129, s0131, s0141 or those names; the one s0115 in `photo-brief.json` is the brief's `removed` list, which a test keeps empty of it. Every keyframe in `c-suite.css` is still used. Four classes (`cs-panel__price`, `cs-price`, `cs-swatches`, `cs-ticket--silver`) were already unused before this change and are left alone. `pnpm typecheck` shows no `src` errors, and `pnpm test` passes 436 of 436.
- [x] 5.3 Take "after" screenshots at the widths of 1.5 and compare them with "before": cropped or faded faces, blurred boxes around sky, empty gaps. Verify what was found and fixed is in this task's notes.
  - *Notes:* Full pages at 390, 768, 1024 and 1440 compared with "before": no faces cropped or faded (the pillars are unchanged), no blurred box around any sky, and no empty gaps. The fade per side holds on the pond, the striped fairway and the cup. One thing found and fixed, which was already there before this change: Home was 8 px wider than the screen at 390 and 768 (`.cs-wipe`'s 20 px reach against a 12 px gutter). `.cs-offer` now clips sideways, and Home measures 390 and 768.
- [x] 5.4 Update DESIGN.md (the C-Suite edge, the shot, and that the edge is not CCG's recipe), PRODUCT.md (the C-Suite photographs and the ledger rule) and `scrollcraft/builds/c-suite-home/BRIEF.md`. Verify none still describes fifteen whole frames, one place per frame, or the replaced photographs.
  - *Notes:* DESIGN.md has a new section, "C-Suite photographs": the per-side edge and why it isn't CCG's `.frame` recipe, what stays framed, the views, and the shot. PRODUCT.md's ledger line now gives a frame one still place on the CCG pages, with no golf frame on them, and lets a C-Suite frame stand in more than one place, never twice on a page. Its C-Suite photograph line now says eleven frames, plus the Korean course views. The scrollcraft BRIEF names the Korean courses. A search of the three for "fifteen", "89 frames" and "one place per frame" finds nothing.
- [x] 5.5 Note in `rename-gg8-to-c-suite-coaching-golf` that 4.4's question about `s0107` is settled, and that 5.3 to 5.5 should review this result. Verify the notes exist and no checkbox there was ticked.
  - *Notes:* added a 5 Dec note under that change's 4.4 (s0107 is settled) and a note, not a tick, under its 5.5 saying 5.3–5.5 should review this result. No checkbox there changed.
- [ ] 5.6 Run the full gate on the NTFS copy: `pnpm test`, `pnpm typecheck`, `pnpm build`, every Playwright project, the `GITHUB_PAGES=1` build, the byte budgets at DPR 1 (1.2 MB at 390 px, 3.5 MB at 1440 px) and layout shift under 0.1. Verify all are green, or that each failure is in the baseline of 1.4.
  - *Notes (5 Dec 2026, not ticked):* All green on the NTFS copy at `2e909d2`, except the Pages build:
    - `pnpm test`: 591 passed, 3 skipped, 1 failed. The failure is `lab-bridge`, already failing in the 1.4 baseline.
    - `pnpm typecheck`: clean.
    - `next build --webpack`: passes.
    - Every Playwright project: 430 passed, 30 skipped, 0 failed (24.6 min).
    - C-Suite pages at DPR 1: photographs at most 1.13 MB at 1440 and 0.51 MB at 390 (budgets 3.5 and 1.2 MB). Layout shift at most 0.0001, and no sideways scroll on Home, Program, Membership or Sign-in.
    - **Not run:** the `GITHUB_PAGES=1` build. Run as the workflow runs it (route files, admin, api and `(c-suite)` removed), it stops prerendering `/` because the build reads the database, and the workflow passes the `DATABASE_URL` secret, which this machine does not use. That build leaves out the C-Suite section entirely, this change touches no CCG page, and the workflow runs on pushes to `main`, not `main-clean`.
- [x] 5.7 Confirm every checkpoint is committed. Verify `git status` is clean for product files and no unrelated file was committed.
  - *Notes:* Three commits on `main-clean`, ahead of origin: `4eed357` (checkpoints 0–3, one commit because removing the replaced frames breaks the pages unless they change with it), `2e909d2` (checkpoint 4) and `2910839` (the gate). Each was staged by path. `git status` shows none of this change's files; what is left belongs to other sessions (the archived doors change, `patch-dependency-vulnerabilities`, `web/GG8/`) and was not committed.
- [x] 5.8 Show the owner the "before" and "after" screenshots and the three open assumptions, and ask whether to push. Verify their answers are in proposal.md and any change they ask for is made.
  - *Notes:* Shown on 5 Dec 2026: before-and-after images of Home and Program at 1440 and 390, Sign-in and Membership at 1440, and the three assumptions. The owner confirmed all three and said to push. Their answers are in proposal.md, and no change was asked for.
- [x] 5.9 With the go-ahead, push to `main-clean`. Verify the Hostinger build succeeds and the four live C-Suite pages show the new photographs and edges.
  - *Notes:* `8ec5ed1` was pushed at about 02:30Z (`04db34a..8ec5ed1`), and https://ajarin.org/c-suite served the new build at 02:32:37Z. The Hostinger logs can't be reached from here, so the live site was checked instead.
    - `/`, `/c-suite`, `/c-suite/program`, `/c-suite/membership`, `/c-suite/sign-in`, `/c-suite/about`, `/contact` and `/team` all return 200. `/contact` and `/team` need the database to prerender, so the full build succeeded.
    - Live in a browser at 1440: Home's four views played to `done`, and the row's captions and the venue line are present. Seven photographs on Home, four on Program and one on Sign-in carry the dissolving mask; Membership has none. No image is broken and nothing scrolls sideways.
    - `/photos/v-home-cup-640.webp` returns 200, and the removed `/photos/s0107-480.webp` returns 404.
- [ ] 5.10 The owner looks at the live pages on their Samsung tablet. Leave this open until they have; an emulator does not count. Verify their findings are recorded here.

## 6. Checkpoint 5 · Backdrops (owner, 5 Dec 2026)

- [x] 6.1 Make each course view a backdrop behind its section's words (design decision 10): the Home value section, and Program's opening, masterclass, course and guests. Verify at 390, 1024 and 1440 that each fills the screen's width behind the text with no visible edge.
  - *Notes:* `View` takes `backdrop={{ side }}`: the figure is absolute behind its section's content and runs the full width of the screen. It is a size container, and its frame keeps the view's shape and covers the section, placed with `clamp()` so the landing point stays in view (80 svh cap on phones). Backdrops are Home's value stage (the pond) and Program's opening, masterclass, course and guests; the course and guests have no shot. The old `cs-figure` parting rules and `.cs-value__lead-photo` are gone. Checked at 1440 and 390, plus 1024 in the contrast pass: the photograph fills the width behind the words, no edge shows, and nothing scrolls sideways.
- [x] 6.2 Shade the words with a still green veil, and verify AA contrast against the pixels behind every text line over a backdrop.
  - *Notes:* A still veil in flat forest fades the section's edges and shades the words' side: 78% → 72% at 40% → 46% → 16% → 0 at 74% on wide screens, and an even 76% on one column, raised from 72% after "Touchpoints:" measured 4.49:1. Every text line over every backdrop was measured at 1440, 1024 and 390 against the lightest 5% of the pixels behind it, with the text hidden: all meet AA with margin.
- [x] 6.3 Start a backdrop's shot from its landing point, and run the row edge to edge. Verify the e2e and unit suites, and that the ball lands where it did and the opening shows behind the words.
  - *Notes:*
    - A backdrop plays when its landing mark is in the middle 70% of the screen, after `WORDS_FIRST` (450 ms).
    - Its arc is short, mirrored to come in from the open side, and `riseFor` sets its height when the ball is struck so the peak stays 24 px below the header.
    - On one column, the backdrop has no line or ring.
    - Landing points moved to the open side: the pond to 0.66, 0.59 and Program's opening to 0.64, 0.72. A new e2e test reads the photograph's pixels at every landing point: grass for each, and the dark hole for the cup.
    - The row runs edge to edge.
    - Checks: unit 438 passed. C-Suite, shot and motion specs in all seven projects: 263 passed, 31 skipped, 1 timed out (D-22 on tablet-chromium, under two workers and 4× CPU throttle). That test passes 3/3 alone. The final build passes 59 on desktop, narrow, tablet-chromium and phone-webkit. Photographs at most 2.08 MB at 1440 and 0.51 MB at 390; layout shift 0.
- [x] 6.4 Capture normal, reduced and tablet motion and send them to the motion reviewer. Verify its verdict and each fix are in this task's notes.
  - *Notes:*
    - **Round 1: fix.** Four findings:
      1. The arc's peak was hidden under the sticky header.
      2. The line and ring crossed the words.
      3. The ball was struck while the words faded in.
      4. The photograph didn't show behind the words.
    - **Round 2: fix.** Findings 1, 3 and 4 are resolved, with no regressions. Finding 2 is resolved on desktop but partial on tablet, where one column puts the text over the whole photograph.
    - **After round 2,** as the reviewer's option (b): under 960 px a backdrop drops its line and ring and keeps the ball and the opening. Checked in my own capture (cap5, tablet): only the ball crosses, and no line or ring is over the words. This last fix was not reviewed again, because the two-round limit had been reached.
- [x] 6.5 Run the C-Suite, motion and layout specs in every project, show the owner, and push with their go-ahead. Verify the live pages.
  - *Notes:* The owner saw the screenshots and said to push. `a7d007e` was pushed at about 07:39Z (`b87f55b..a7d007e`), and https://ajarin.org served the backdrops at 07:41:35Z.
    - `/`, `/c-suite`, `/c-suite/program`, `/c-suite/membership`, `/c-suite/sign-in`, `/contact` and `/team` all return 200, so the full build succeeded.
    - Live at 1440 and 390: Home has 1 backdrop, and all four of its shots ran to `done`. Program has 4 backdrops, and the masterclass ran to `done`; the opening plays in CSS on arrival, and the course and guests have no shot. No image is broken and nothing scrolls sideways.
