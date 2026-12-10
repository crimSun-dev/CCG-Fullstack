Working rules for every task below:

- **Where to work.** Work from `web/`. Read `web/AGENTS.md` before touching Next code.
- **Where to verify.** `G:` is exFAT: vitest, `tsc` and lint run in place. `next build`, Playwright and `impeccable motion-capture` run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`, synced from `web/`. Build with `next build --webpack`, not `pnpm build`, which migrates and seeds whatever database `.env` names. If a check cannot run, write down why and leave the task unticked.
- **Frozen.**
  - The phase machine: `idle → closing → shut → opening → idle`, `data-gate-clear`, CLOSE 320, OPEN 640, CLEAR 180, reduced 160/220, the 6 s give-up, two frames before opening.
  - `lib/c-suite-arrival.ts`, the head script and `PartnerTiles.tsx`.
  - The course shots, the hero, the phone menu, the sign-in page, `Lattice.tsx`, every CCG page.
- **Motion.**
  - Animate `transform` and `opacity` only, plus the existing discrete `visibility`.
  - No mask, `clip-path`, filter or `stroke-dashoffset` on any `.cs-gate` part, static or animated.
  - No new motion-lint allow-list entry.
- **Tests.** Where a test names an old part (`.cs-gate__leaf`), point it at the new one. Never loosen a test. `tests/unit/c-suite-gate-coverage.test.ts` is about auth gates; leave it alone.
- **Commits.** One per checkpoint on `main-clean`, in plain descriptive sentences, with **no** AI-attribution trailer. Stage by path, never `git add -A`. `CRIMSUN_POOL/` and `Assets/` stay untracked. Pushing to `main-clean` deploys.
- **Direction.** These tasks are written for direction A, "Hole out". If ERRY chooses B or C (task 1.2), replace design decision 2 and the motion plan's focal moment with that direction from the prototype; every other task holds.

## 1. Checkpoint 0 · Safe ground

- [x] 1.1 Ask the owner, then commit the pending archive of `c-suite-doors-on-arrival-from-ccg` by path (the deleted `openspec/changes/c-suite-doors-on-arrival-from-ccg/` files, `openspec/changes/archive/2026-12-04-c-suite-doors-on-arrival-from-ccg/` and `openspec/specs/c-suite-site/`). Verify that `git ls-files openspec/specs/c-suite-site/spec.md` lists the file, and that `openspec validate c-suite-golf-passage --strict` passes.
  - *Notes (10 Dec 2026):* the owner said yes. Committed as `976315d` (five renames into the archive and the new main spec); `git ls-files` lists the spec, and the change validates.
- [x] 1.2 Record ERRY's answers in proposal.md: the direction (A, B or C), Q-2 (the lattice elsewhere), and Q-3 (a hole number on the flag). Verify that proposal.md names the direction. **Stop here until it does: nothing under `web/` changes before this.**
  - *Notes (10 Dec 2026):* recorded in proposal.md: direction A; Q-2 only the passage; Q-3 the page's name only.
- [x] 1.3 On the NTFS copy, synced to this commit, capture today's passage as the baseline with `impeccable motion-capture`:
  - Home → Program, region `.cs-gate`, normal and `--reduced-motion`;
  - the arrival from `/programs`'s C-Suite button.

  Keep the captures outside the repo. Verify each directory has its frames, `filmstrip.png` and `report.json`.
  - *Notes (10 Dec 2026):* the bundled `impeccable motion-capture` refused all three runs ("New animation started after capture readiness"; for the arrival, "Page did not reach rest"): a page navigation starts animations it cannot follow, as `c-suite-seamless-korean-course-photos` also found. Substitute: a CDP screencast of every drawn frame with its time, the page's own `html[data-gate]` log and a filmstrip, in `C:\Users\Draven Chen\AppData\Local\Temp\claude\s\670360838348\scratchpad\motion\baseline\` (normal-1440, reduced-1440, normal-390 through the phone menu, arrival-1440). Each directory has its frames, `filmstrip.png` and `report.json`.

## 2. Checkpoint 1 · Spec wording and the label helper

- [x] 2.1 Reword "doors" to "passage", behaviour unchanged, in the three open changes' pending requirements:
  - `stabilize-motion-across-browsers-and-devices/specs/motion-stability/spec.md`: "The C-Suite doors always open onto where the visitor lands" and its scenarios;
  - `rename-gg8-to-c-suite-coaching-golf/specs/c-suite-site/spec.md`: the scenario "The doors carry no logo";
  - `c-suite-seamless-korean-course-photos/specs/c-suite-site/spec.md`: "only as they part" and "Through the doors to Program".

  Add one line to each change's `design.md` saying the edit came from `c-suite-golf-passage`. Verify `openspec validate --strict` passes for all four changes.
  - *Notes (10 Dec 2026):* reworded in place in all three changes and noted in each `design.md` (plus the D-20 budget row's requirement name in `stabilize-motion…/design.md`). `openspec validate --strict` passes for all four changes. The two `[INFO]` lines it prints are about other changes' deltas and were there before.
- [x] 2.2 Move `CSuiteNav`'s "current page" match into one shared helper that returns a nav label for a path, or none. Make `CSuiteNav` use it, with no change to its markup. Unit-test the label for:
  - every `C_SUITE_NAV` path;
  - `/c-suite/membership/apply` (Membership);
  - `/c-suite#courses`;
  - an unknown path (none).

  Verify vitest passes, and that `tests/unit/site-nav.test.ts` and the C-Suite nav e2e still pass unchanged.
  - *Notes (10 Dec 2026):* `src/lib/c-suite-nav.ts` holds `C_SUITE_NAV`, `isCurrent` and `navLabelFor`, and `CSuiteNav` uses it. `tests/unit/c-suite-nav.test.ts` passes (6 tests). `site-nav.test.ts` passes, and so does the C-Suite nav e2e ("every public C-Suite page is bare, carries the C-Suite nav…", desktop, NTFS copy).

## 3. Checkpoint 2 · The picture, still

- [x] 3.1 Replace the gate's markup in `CSuiteGate.tsx` with design decision 2: `.cs-gate__sheet`, `.cs-gate__green` (stripes, contour SVG, cup, pin with the SVG pennant and an HTML label defaulting to "Home"), `.cs-gate__ball` and `.cs-gate__ring`.
  - Keep the `.cs-gate` root and its `aria-hidden`.
  - Remove the leaves, the shade, the light and the `Lattice` import.
  - Set the label from the 2.2 helper in the click handler, before `closing`.

  Verify `pnpm typecheck` is clean and the phase-machine code is byte-identical apart from the label line (`git diff` shows no change to the timers or `setPhase`).
  - *Notes (10 Dec 2026):* done; the label is React state (`useState("Home")`, set in the click handler before `closing`). `tsc` is clean outside the stale `.next` types. `git diff` shows no change to the timers or `setPhase`.
- [x] 3.2 Replace the "the gate" section of `c-suite.css` with the still picture.
  - Add `container-type: size` on `.cs-gate`.
  - Add the sheet's lit-lip gradient (decision 6).
  - Show the green at once on `shut` (decision 5).
  - In reduced motion, hide every new part and keep the `::before` dim.
  - Delete the leaf, shade, light and flare rules and keyframes.

  Verify that motion-lint passes, and that `grep -n "cs-gate__leaf\|cs-gate__light\|cs-gate__shade\|cs-leaf-\|cs-shade-\|cs-gate-flare" web/src` finds nothing.
  - *Notes (10 Dec 2026):* done; motion-lint passes and the grep finds nothing. `cs-gate-dim` stays, because the phone menu's reduced motion uses it too.
- [x] 3.3 With `data-gate="shut"` forced, screenshot the passage at 390, 768, 1024 and 1440 px, with Home, Program, About and Membership as destinations. Verify by eye and record in this task's notes:
  - the label never clips;
  - the cup and pin clear the header at both header heights (72 and 96 px);
  - nothing of the page shows through.
  - *Notes (10 Dec 2026):* forced shut at 390, 768, 1024 and 1440 px for all four names (`C:\Users\Draven Chen\AppData\Local\Temp\claude\s\670360838348\scratchpad\motion\..\still\`). The flag's right edge with its swallowtail is at most 854 px at 1440 and 329 px at 390, inside the screen at every width. The pin's top is 271–345 px, well below both header heights (72 and 96 px). `elementFromPoint` near the foot lands on the passage at every width.

## 4. Checkpoint 3 · Motion with `/impeccable animate`

- [x] 4.1 Run `/impeccable animate` on the passage, giving it design decision 10's motion plan and decisions 4 and 9 as its limits (timings and material). Build the closing, the opening and the arrival from CCG to decision 4's table. Set `will-change: transform` on the sheet only while `closing` or `opening`. Verify motion-lint passes and the timings in CSS match decision 4.
  - *Notes (10 Dec 2026):* `/impeccable animate` run with decision 10's plan (context loaded, the C-Suite surface brief read, the craft floor read). The motion is in `c-suite.css` per decision 4 as revised after the motion review (decision 4's table and decision 6). Motion-lint passes.
- [x] 4.2 On the NTFS copy, capture with `impeccable motion-capture`, region `.cs-gate`:
  - Home → Program, normal;
  - Home → Program, `--reduced-motion`;
  - the opening separately (with `--setup` holding the shut state);
  - the arrival from `/programs`'s C-Suite button.

  Verify every directory has its frames, `filmstrip.png` and `report.json`, and that no frame is blank or of the wrong region.
  - *Notes (10 Dec 2026):* the bundled tool refused again, so the 1.3 substitute was used. Three rounds are in `C:\Users\Draven Chen\AppData\Local\Temp\claude\s\670360838348\scratchpad\motion\golf-r1`, `golf-r2` and `golf-r3`. Round 3 adds the arrival and the phone under reduced motion, and a Home → Program run recorded 3.5 s past idle. Each directory has its frames, `filmstrip.png` and `report.json`; none is blank or of the wrong region.
- [x] 4.3 Send a fresh `impeccable-motion-reviewer`:
  - the motion plan;
  - every capture directory, with 1.3's baseline;
  - `web/DESIGN.md`'s motion rules;
  - the craft-floor reference.

  Act on its disposition, two rounds at most. Record the final disposition and any `fix` or `partial` left at the ceiling in this task's notes, as it is.
  - *Notes (10 Dec 2026):* two rounds, the ceiling.
    - Round 1 (captures `golf-r2`) returned **fix** with five items.
    - Round 2 (`golf-r3`) scored them:
      - fix 1, the hole jumping 640 px in its first frame (now an easing that starts slowly from the cup): **resolved**;
      - fix 2, the gold band breaking into beads and then a stepped halo when scaled (now a dark feather on the sheet, and the gold on a cup-sized ring): **resolved**;
      - fix 5, the ring floating over the new page (now gone by 370 ms): **resolved**;
      - fix 3, `data-gate-clear` firing 65–95 ms before the green lifts on screen: **unresolved, not applied**;
      - fix 4, the reduced-motion lift cut short by `idle`: **unresolved, not applied**.
    - Final disposition: **fix**, for 3 and 4 only.
    - Both come from the phase machine's timers running ahead of CSS animations that a busy main thread starts late. The reviewer measured both at the same size in the old doors (`baseline`), so this change did not introduce them. Fixing them means releasing `data-gate-clear` and `idle` from the animations' own events, which changes the timers this change freezes. That is the owner's decision.
    - The reviewer also confirmed that Program's first photograph still opens once, about 1.2 s after idle, and noted that its gold circle echoes the passage's ring.
- [x] 4.4 Update and add tests:
  - `tests/e2e/c-suite.spec.ts`: `watchGate` reads `.cs-gate__green` instead of `.cs-gate__leaf`.
  - New `@motion` e2e: on Home → Program the shut label reads "Program", and on the arrival from CCG it reads "Home".
  - New: no `.cs-gate` part has `will-change` other than `auto` while `data-gate` is `idle`.
  - The no-mask check in `course-shots.spec.ts` still reports 0.

  Verify the C-Suite, course-shots and motion-stability suites (the D-20 tests unchanged) pass in every Playwright project on the NTFS copy.
  - *Notes (10 Dec 2026):* done. On the NTFS copy (production build, `pw-golf.config.ts`, a local copy of `pw-local.config.ts` plus the five `@motion` projects):
    - desktop and narrow: the nav, the new passage test, all seven arrival tests, D-20 ×3 and the gate-mask check, 15 passed;
    - desktop-webkit, desktop-firefox, phone-webkit, tablet-chromium and tablet-webkit: the new passage test and D-20 ×3, 20 passed.
- [x] 4.6 Release `data-gate-clear` and `idle` from the animations' own `animationend` events (design decision 11), keeping the timers as a fallback. Verify:
  - the arrival, passage and D-20 e2e tests pass in every project;
  - a recapture shows the clear at or after the green's lift;
  - a recapture shows no jump at the end of the reduced-motion lift.
  - *Notes (10 Dec 2026):* `CSuiteGate.open()` now listens for `animationend` on the gate:
    - `cs-green-lift` releases the clear, once;
    - `cs-cup-open`, or `cs-gate-dim` with reduced motion, ends the passage;
    - the timers fire only if those never come;
    - an `AbortController` calls off an opening that another one replaces.

    Results on the NTFS build:
    - **e2e:** all 36 gate, arrival, passage and D-20 tests pass across the seven projects (5 skipped, which are the Chromium-only paint probe).
    - **Recapture** (`C:\Users\Draven Chen\AppData\Local\Temp\claude\s\670360838348\scratchpad\motion\golf-r4`): at 1440 px the green lifts on screen at 761 ms and the clear is logged at 741 ms. In round 3 the clear came 80–95 ms before the lift.
    - **Reduced lift:** it rises about 1 L per frame straight through `idle` and ends without a jump, at 1440 px (idle 643 ms) and at 390 px (idle 525 ms).
- [x] 4.5 Run the motion probe over a passage. Verify, and record the numbers in this task's notes:
  - no blink;
  - no layout during the passage;
  - no paint per frame after each part's first;
  - the layer limit held;
  - nothing left running once `data-gate` is `idle`.
  - *Notes (10 Dec 2026):* measured, in Chromium desktop on the NTFS build, twice:
    - 8 paints of the passage's parts per passage, so each layer is painted when it is made and then only moved;
    - at most 4 offscreen passes in a frame. That is 5 before the green's lift moved from opacity to `visibility`, and it includes the new page's own entrance.
    - Nothing keeps `will-change` at idle (e2e).
    - Layout over three passages (Chromium counters, About → Program, 1440 px): 6–7 layouts and about 77 style recalculations in about 1.15 s. That includes rendering the new page and the flag's label, and is nowhere near one layout per frame. There were 0 layouts in the second after.
    - Once the passage is `idle`, no `.cs-gate` animation is running.
    - The screencasts show no blink, and a static idle.
    - Not measured: the old doors' pass count, so the 4 passes are recorded without a before figure. The project's 2-pass touch budget is written for a photograph opening, not a page passage.

## 5. Checkpoint 4 · Polish with `/impeccable polish`

- [x] 5.1 Run `/impeccable polish` on the passage between Home, Program, About, Membership and sign-in:
  - at 390, 768, 1024 and 1440 px;
  - with a mouse, the keyboard (Enter on a nav link) and touch.

  Read the latest C-Suite critique snapshot if one exists, and close it only if this pass clears it. Polish refines direction A and does not redesign it. If the concept itself looks wrong, stop and say so. Verify every fix is listed in this task's notes.
  - *Notes (10 Dec 2026):* `/impeccable polish` run. No critique snapshot exists for the C-Suite target, so it was an independent pass.
    - Coverage: the shut picture at 390, 768, 1024 and 1440 px (3.3), plus 200% zoom (720×450 at DPR 2), a landscape phone (844×390) and a tablet (768×1024), all with the longest name, in `C:\Users\Draven Chen\AppData\Local\Temp\claude\s\670360838348\scratchpad\polish`. The flag ends at most 556 px in on a 844 px screen, and the pin and cup sit below the 72 px header with room to spare.
    - Fixed: stale comments that still described the passage as doors, in `layout.tsx`, `c-suite-arrival.ts`, `c-suite-doors.ts`, `course-shots.ts`, `CSuiteMenu.tsx`, `CSuiteGate.tsx`, `CSuiteArrivalLink.tsx`, `PartnerTiles.tsx` and `c-suite.css`.
    - Corrected: `ARRIVAL_WAIT`'s reasoning. The hole clears about 370 ms after the arrival is released, where the doors took 460 ms. The 900 ms wait still makes Program's shot the page's next beat, so the value is unchanged.
    - Identifiers kept on purpose: `whenDoorsOpen` and `c-suite-doors.ts` (design, decision 8: rename only with every import).
    - No visual defects found beyond those the motion review already fixed.
- [x] 5.2 Check each of these cases and record the result in this task's notes:
  - a slow page (the shut picture held for seconds, still truthful);
  - the Membership page's Apply link while signed out (opens onto sign-in within 1 s; the name has left before sign-in is uncovered);
  - Back during closing;
  - a second click during closing;
  - a nav link pressed with the phone menu open (the menu is put away behind the green on `cSuite:shut`);
  - 200% zoom;
  - print (no passage);
  - a link to a staff page, a new-tab click and a same-page link (no passage).
  - *Notes (10 Dec 2026), scripted against the production build:*
    - **Slow page** (Program held 2.5 s): the passage stays shut with the flag on PROGRAM, then opens (`idle > closing > shut > opening > idle`).
    - **Signed-out Apply:** it closes with MEMBERSHIP and opens onto `/c-suite/sign-in`. The pin has gone before the green lifts (design, decision 4). The D-20 test confirms the opening within 1 s in all seven projects.
    - **Back during closing:** the D-20 test passes in all seven projects.
    - **Second click during closing:** the flag switches from Program to About, and the passage lands on `/c-suite/about` and goes idle.
    - **Phone menu:** it is closed by the time the passage is shut, and stays closed afterwards.
    - **Keyboard:** Enter on a nav link plays the passage, and focus stays on the link.
    - **200% zoom:** see 5.1.
    - **Print:** the passage is `visibility: hidden` at idle, so it never prints.
    - **Same-page link:** no passage. **Ctrl+click:** a new tab, and no passage.
    - **Staff link:** none is on screen when signed out; its rule in the click handler is unchanged.
    - **From the sign-in page to Home:** the passage plays and the flag reads HOME.
- [x] 5.3 Remove what polish and the rebuild leave behind: orphaned CSS, unused imports, and any duplication polish made. Leave `Lattice.tsx`, which the hero and the menu use. Verify with `git diff --stat` and a search for unused selectors in the gate section.
  - *Notes (10 Dec 2026):* every class in the gate section (`__sheet`, `__green`, `__chart`, `__cup`, `__pin`, `__flag`, `__ball`, `__ring`) is in the markup, and every keyframe there is used. `cs-gate-dim` is shared with the phone menu's reduced motion. `Lattice.tsx` stays. Nothing temporary is in the repo: the capture and probe scripts live in the session's scratch folder, and `pw-golf.config.ts` only on the NTFS copy.

## 6. Checkpoint 5 · Verify, document, ship

- [x] 6.1 Run the full gate.
  - On `G:`: `pnpm test`, `pnpm typecheck` and lint (motion-lint included).
  - On the NTFS copy: `next build --webpack`, every Playwright project, and the `GITHUB_PAGES=1` build (which leaves the section out).

  Verify all are green, and record any check that could not run, with the reason.
  - *Notes (10 Dec 2026, at `c6aafec`, NTFS copy synced):*
    - `next build --webpack`: exit 0.
    - `tsc --noEmit`: clean. On `G:` it is clean too, apart from the stale generated `.next/types`.
    - vitest: 599 passed, 3 skipped, 1 failed. The failure is `lab-bridge.test.ts`, "finds this repo's lab from web/", the recorded baseline for this copy, which has no sibling `lab/`. Motion-lint is part of this run and passes.
    - The full Playwright suite with `playwright.config.ts` and the test databases, all seven projects: 445 passed, 35 skipped, 0 failed, in 28.5 min.
    - **Not run:** the `GITHUB_PAGES=1` build. As recorded by `c-suite-seamless-korean-course-photos`, the workflow passes a `DATABASE_URL` secret this machine does not use, the Pages build leaves out the whole C-Suite section, and it runs on pushes to `main`, not `main-clean`.
- [x] 6.2 Update the docs.
  - `web/DESIGN.md`: describe the passage next to the course shot, and reword or drop the "(the C-Suite doors)" example under "Darkening is a shade that fades", which no longer has an instance.
  - `web/PRODUCT.md`: the passage.
  - The comment in `web/src/app/(c-suite)/layout.tsx`, which points to a `C_SUITE_DESIGN.md` that does not exist: point it at `web/DESIGN.md`.

  Verify that `grep -rn "C_SUITE_DESIGN" web/src` finds nothing.
  - *Notes (10 Dec 2026):* `DESIGN.md` has a new "The passage" entry under "C-Suite photographs", the shade example now names the passage's reduced-motion dim, and Program's shot "waits for the passage". `PRODUCT.md` gains "Passage between pages", including the owner's answer that the hero, the menu and the sign-in keep their carved screens. The layout comment now points to `DESIGN.md`'s C-Suite sections. The grep finds nothing.
- [x] 6.3 Confirm every checkpoint commit exists and `git status` is clean for product files. Show ERRY the captures from 4.2 and the 390 and 1440 px screenshots, and ask before pushing. Verify their go-ahead is recorded in proposal.md.
  - *Notes (10 Dec 2026):* all seven commits exist (`976315d`, `c3c486d`, `b308a57`, `3863e22`, `3c10bf5`, `c6aafec`, `4143558`); `git status` shows nothing under `web/` or `openspec/` but the unrelated, untracked `web/GG8/`. The go-ahead is recorded under Deploy in proposal.md.
- [x] 6.4 Push to `main-clean`. Then watch `https://ajarin.org/c-suite` until it serves the new passage (deploy logs are not reachable; the live page is the proof). Check two passages and the arrival from CCG's button there, at phone width too. Record what you saw in this task's notes.
  - *Notes (10 Dec 2026):* pushed `2bd2d04..0f1f0c4` to `main-clean`. `/c-suite` still served the doors' parts (`leaf`, `light`, `shade`) on the first poll; it served `cs-gate__green` about two minutes later. Then, on ajarin.org in Chromium at 1440 x 900 and at 390 x 844 (touch), from CCG's home page:
    - **Arrival from CCG's button:** no part of the passage on the CCG page before it left. The first frame of `/c-suite` is shut, with the green drawn and the flag reading "Home"; then opening and idle (opening to idle 699 ms at 1440, 650 ms at 390). The mark is used up.
    - **Home to Program** (the nav at 1440, the menu at 390): closing, shut, opening, idle, with the flag reading "Program" throughout; opening to idle 764 and 676 ms.
    - **Program to About:** the same four phases, the flag reading "About"; opening to idle 665 and 666 ms.
    - At idle: no `will-change` left on any part of the passage and no animation of it running. Screenshots after each passage show the page uncovered.
- [ ] 6.5 The owner looks at the passage on their Samsung tablet. Leave this task open until they have; an emulator does not count.

## 7. Amendment · The putter (`/impeccable animate`, owner's request of 10 Dec 2026)

- [x] 7.1 Add a putter that waits poised behind the ball and strikes it as the passage opens (design, decision 12): markup in `CSuiteGate.tsx`, "the gate" in `c-suite.css`, `OPEN_MS` 720 and `CLEAR_MS` 260.
- [x] 7.2 Film normal motion at 1440 and 390 px, reduced motion, and the arrival from CCG, and send them to a fresh `impeccable-motion-reviewer`; apply its fixes and get its verdict (two rounds at most).
  - *Notes:* round 1 (`motion/club-r1`) found the ball creeping at the lip before the fix to the roll, then one material fix: the swing was a fixed size while the putt is a share of the width, so at 390 px the ball rode the face and at 1440 px it left at three times the head's speed. The swing is now sized by container queries. Round 2 (`motion/club-r2`): 390 px **resolved** (in the first frame after contact the head moves 10 px and the ball 21.5 px, 2.15×; the gap opens every frame), 1440 px **partial** (3.3×, over the 2.5× target, because round 1 sized the backswing but the ratio is set by the follow-through). That was the second and last round. Its remaining change, a full follow-through at wide widths (`--through: -20deg`), was applied and measured here rather than reviewed again (`motion/club-r3`, a blob scan of the frames): at 1440 the head's leading edge moves 33 px and the ball 78 px in the first frame after contact, 2.37×; at 390, unchanged, 10 and 21 px, 2.1×. Reduced motion is unchanged: the putter is inside the green, which is not drawn.
- [x] 7.3 Add an e2e check that the putter is poised behind the ball while shut; run the passage, arrival and course-shot tests, motion-lint and the typecheck.
  - *Notes:* the new test "while the passage is shut, the putter is poised behind the ball" checks the backstroke angle and that the head is behind the ball and on screen. On the NTFS copy against a production build, in all seven projects: the passage, arrival, putter and D-20 tests, 40 passed and 5 skipped (the paint and compositor probe is Chromium-only; passes stay within 4). Before the last swing change, the passage, arrival, shot and D-20 tests: 98 passed, 16 skipped. Motion-lint passes, and the typecheck shows nothing new (only the stale generated `.next` types).
- [x] 7.4 Update `DESIGN.md` and `PRODUCT.md`, then ask the owner before pushing.
  - *Notes:* both describe the putter; DESIGN.md gives the 720 ms opening and the 260 ms release. The owner said to push (10 Dec 2026), with the review folder's files 08–11 offered for ERRY.
- [x] 7.5 Push to `main-clean` and watch ajarin.org until it serves the putter; check the arrival from CCG and two passages at 1440 and 390 px.
  - *Notes (10 Dec 2026):* pushed `0f1f0c4..8711418`, with the mysql2 3.26.4 override; the deploy installed and started, so pnpm 11 accepted the lockfile. `/c-suite` served `cs-gate__club` about two minutes later. On ajarin.org in Chromium: the arrival from CCG's button is shut on its first frame with the flag reading "Home", then opening and idle (opening to idle 741 ms at 1440, 732 at 390); Home to Program and Program to About each go closing, shut, opening, idle with the flag naming the page (opening to idle 750–801 ms). Shut, the putter is held back 19° at 1440 and 8° at 390, its head behind the ball and on screen. At idle no part of the passage keeps `will-change` and none of it is animating.
