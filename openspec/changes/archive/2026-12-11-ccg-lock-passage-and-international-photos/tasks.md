Builds run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`, synced with robocopy, excluding `.env`) with `next build --webpack`. Vitest and tsc run in place. Stage by path. No Co-Authored-By trailers. Pushing `main-clean` deploys, so ask first.

## 0. Before anything

- [x] 0.1 Check that `main-clean` holds the three local commits from 10–11 Dec (the mysql2 3.26.5 pin, the C-Suite archive, and the putter's live notes). Ask the owner whether to push them first, after 00:35Z on 11 Dec, so this change starts from a deployed base. Verify with `git log origin/main-clean..main-clean` and `git status`.

  - *Notes (11 Dec 2026):* before pushing, a clean pnpm 11.29 frozen install with the 24-hour check on accepted mysql2 3.26.5. The owner said to push. Pushed `8711418..f6f9a67`; ajarin.org's build ID changed from `y6PCwWp9…` to `sDJPP7Lc…` about three minutes later, and `/`, `/philosophy`, `/contact` and `/c-suite` answer 200.
## 1. Checkpoint 1 · Photographs (owner picks before anything is built)

- [x] 1.1 Write a small script that, for each slot (the Contact opening, the "Get in touch" panel, Philosophy's second opening photograph, and Values), lists the supplied event and office frames that appear on none of that slot's pages. The panel's pages are Home, Philosophy, Why, Programs, every program page, The coach, Team and Locations. Verify: the script's output names at least three candidates per slot, and none of them is on any of that slot's pages.
  - *Notes (11 Dec 2026):* the script reads the photographs out of the built pages (`scratchpad/photo-slots.py`). Published candidates: Contact 21, Philosophy's opening 17, Values 17. **The panel has none:** it closes ten pages, and every published CCG frame is already on at least one of them. Its candidates therefore come from the supplied set's held-back photographs, or from a crop of `c0025`. Held back and suitable: WA0121 (three executives on a sofa), WA0118 (a formal banquet), WA0113 (a rooftop dinner), WA0116 (a private dining room) and WA0073 (a group in suits in a marble lobby). Ruled out: WA0071 (hanbok), WA0076 and WA0096 (Korean street signs), WA0023 and WA0031 (Korean-style meals), and WA0123/0134/0137 (golf clubhouse; golf frames never appear on CCG pages).
- [x] 1.2 Try crops at full size: `s0102` below the billboard, and `c0025` below the shop signs. Reject any crop that cuts a face, keeps any Korean sign, screen or lettering, or leaves no room for the section's words. Verify by looking at each crop at 1440 and 390 px in its real place (the section's layout from `closeups.ts`).
  - *Notes:* `s0102` cropped to (0, 0.6, 1, 1) of the frame qualifies. The four men stand on the plaza without the billboard or the small screen above it. The shop displays carry Latin-letter ads, and one hoodie reads "Erasmus School of Economics". `c0025` cropped to (0.1, 0.36, 0.95, 0.72) qualifies too. All four faces are whole, the shop signs are above the crop, and the only lettering left is Latin-script stickers on the glass (CISCO, ADT). Lower crops cut off the faces, which sit directly under the signs. Still to do: the look at 1440 and 390 px in the real place, once the owner has chosen (built in 1.4).
  - *In place (11 Dec 2026, a production build on the NTFS copy, reduced motion for the resting pictures):*
    - **Contact at 1440:** the four whole, the left-most man fading into the side as tall photographs do, and no face behind the title.
    - **The panel on /team:** all four faces at 390 and 1440.
    - **Values:** the first crop, (0, 960, 1024, 640) px, cut the men's heads at the section's top at 1024 and 1440, because the section shows the photograph from its top. It was re-cropped to (150, 860, 585, 740) px: about 120 px above the heads, and ending just past the right-hand man, before a poster and the small lettering beside the Starfield sign. The heads are now whole at all three widths. At 1440 the right-hand man falls in the side's fade, above the words and not behind them.
- [x] 1.3 Make a contact sheet for the owner in `CRIMSUN_POOL/ccg-international-photos-review/`. For each slot it shows the current photograph, the crop where one qualifies, and up to three swaps from 1.1, each labelled with its frame id. Add a README. Ask the owner to choose. Verify their choice is recorded in this task's notes.
  - *Owner's choice (11 Dec 2026):* Contact and the panel: **A, `c0025` cropped**. Philosophy: **A, WA0118, the banquet** (`s0118`). Values: **A, `s0102` cropped**. Sheets and README are in `CRIMSUN_POOL/ccg-international-photos-review/`.
- [x] 1.4 Apply the choice:
  - `photos.ts`: frames and alt text describing the picture as published;
  - `frame-crops.json` and `closeup-crops.json`: crops;
  - `closeups.ts`: the Philosophy and Contact field labels;
  - `photo-brief.json`: the four folders;
  - `photos-held-back.json`: the reason;
  - move the supplied files under `Assets/Updated Format/CCG` to `Removed Parts`;
  - rebuild with `scripts/build-photos.py`;
  - delete the published files and close-ups of any frame with no place left.

  Verify:
  - `vitest run tests/unit/photo-brief.test.ts tests/unit/framing-contrast.test.ts` passes;
  - `grep -rn "Seoul" web/src/content/photos.ts web/src/content/closeups.ts` finds only the Locations photograph `s0103`.
  - *Notes:*
    - Crops: `c0025` (187, 1440, 1588, 1440) and `s0102` (150, 860, 585, 740), as revision 2 of each, with new focal regions and close-ups drawn inside them.
    - The banquet: `s0118`, from the C-Suite set, was taken off the held-back list. It is copied into the Philosophy folder as `IMG-20261202-WA0118.jpg`.
    - `c0078` is out of the registry and held back with the owner's reason. Its supplied file moved to `Removed Parts`, and the brief records the removal.
    - Descriptions now say "outside a glass shopfront", "on a paved city plaza at dusk" and "a long dressed banquet table".
    - `build-photos.py` rebuilt the photographs and close-ups. Published files for `c0025`, `c0078` and `s0102` (revision 1) are gone; `c0025r2`, `s0102r2` and `s0118` are new.
    - `vitest run tests/unit`: 55 files, 444 tests passed.
    - `grep Seoul` in `photos.ts` and `closeups.ts` finds only `s0103` and the Locations label.
    - Tests updated: `closeups.test.ts` (`s0118` reaches the section) and `living-photos.spec.ts` (the opening's pair).
- [x] 1.5 In the open change `reduce-ccg-photo-rotation`, change "the faces of the four people in it" to "the faces of the people in it", in the requirement and its scenario (design, decision 12). Verify with `openspec validate reduce-ccg-photo-rotation`.
  - *Notes:* **no edit was needed.** The owner chose the crop of `c0025`, so the panel keeps the same four people, and "the faces of the four people in it" is still true as written. Decision 12 assumed a swap.
- [x] 1.6 Look at Contact, every page that ends with the panel, and Philosophy at 390, 1024 and 1440 px: no Korean sign, screen or gesture, every face whole, and words readable over the photograph. Run the living-photos and photo e2e specs on the NTFS copy. Verify they pass, then commit ("checkpoint 1").

  - *Notes (11 Dec 2026, a production build on the NTFS copy):* Contact, the panel on every page that ends with it, Philosophy's opening and Values were looked at at 390, 1024 and 1440 px. There is no Korean sign, screen or gesture, every face is whole, and the words are readable (see 1.2 for the Values re-crop). `living-photos`, `single-photo`, `photo-pages` and `photo-motion` passed 131 of 131 in all seven projects, and `framing` passed 2 of 2. The unit suite passed 444 of 444.
## 2. Checkpoint 2 · Shared nav and the still picture

- [x] 2.1 Move the CCG nav list and `isCurrent` into `web/src/lib/ccg-nav.ts`, with `passageLabelFor(path)` (Home for `/`, the nav label for a nav page or one under it, nothing otherwise) and `takesPassage(path)` (design, decision 7). `SiteNav.tsx` imports them. Verify with a new `tests/unit/ccg-nav.test.ts`, which covers every nav page, a program page, `/privacy`, and each excluded path (`/login`, `/register`, `/account`, `/admin`, `/c-suite`, `/office`, `/lab`, `/forgot-password`, `/reset-password`), and with an unchanged header at 1440 and 390 px.
  - *Notes:* `ccg-nav.test.ts` passes 5 of 5, covering every nav page, a program page, `/privacy` and the twelve excluded paths. The header is unchanged in the 1440 and 390 px shots (Philosophy marked current).
- [x] 2.2 Read `web/DESIGN.md` ("World", "The mark", "Motion", "How motion is drawn") and the impeccable craft floor. Then build the shut picture in `web/src/components/CcgPassage.tsx` and a "the passage" section of `web/src/styles/site.css` (design, decision 2). Its parts:
  - the ground;
  - construction hairlines at the mark's radii, with the ±45° cuts;
  - the outer and inner Cs turned apart;
  - the pale disc;
  - the page name, with its short blue rule.

  Mount it in `web/src/app/(ccg)/layout.tsx`. Verify by forcing `html[data-pass="shut"]` on each page and screenshotting at 390, 768, 1024 and 1440 px, and at 200% zoom. The emblem is centred below the header and complete, the name never wraps or clips ("Why coaching" is the longest), and nothing shows the old page.
  - *Notes:* forced `shut` with "Why coaching" (the longest name) and "Home", at 390×844, 768×1024, 1024×768, 1440×900, 844×390 landscape, and 1440×900 at 200% zoom (`scratchpad/pass-still`). The mark is centred below the header, crisp and complete, and nothing of the old page shows. The name never wraps; in the tightest case, the landscape phone, it ends 12 px above the bottom edge. The real mark's filled parts are used, not strokes (design, decision 13).
- [x] 2.3 Commit ("checkpoint 2").
  - *Notes:* committed together with checkpoint 3 as `cfd71b4`, because the still picture and the motion were built in one file.

## 3. Checkpoint 3 · Motion with `/impeccable animate`

- [x] 3.1 Implement the phase machine on `html[data-pass]` from the C-Suite pattern (design, decision 1). It covers:
  - click capture for passage links only;
  - prefetch while the passage closes, and push once it is shut;
  - opening two frames after arrival;
  - opening on any change of page, including a redirect, and on `popstate`;
  - a 6 s give-up;
  - `data-pass-clear` and `idle` from `animationend`, with fallback timers.

  The phone menu closes when the passage is shut. Verify with e2e tests in a new `web/tests/e2e/ccg-passage.spec.ts`:
  - Philosophy → Programs runs closing, shut, opening, idle, with the name "Programs" while shut;
  - each nav page is named correctly;
  - the excluded links get no passage;
  - Back during the passage opens it within one second;
  - a redirected link opens onto where it lands;
  - no JavaScript means plain links;
  - at idle no part keeps `will-change` or runs an animation.
  - *Notes:* `ccg-passage.spec.ts` covers phases and names, every page named, the top of the page, Back, a redirect, the excluded links, reduced motion and no JavaScript, plus the probe, the held opening and the film. On a production build of the NTFS copy, in all seven projects: 22 passed, 5 skipped (the Chromium-only probe elsewhere).
- [x] 3.2 Run `/impeccable animate` on the passage. Write the motion thesis (focal moment: the lock; continuity: the page closing onto the disc and the next page opening from it; feedback: the name; budget), then implement closing and opening (design, decisions 3 and 4). Implement the reduced-motion dim (decision 8). Verify `vitest run tests/unit/motion-lint.test.ts` passes.
- [x] 3.3 Hold the entrances (design, decision 5): `lib/ccg-pass.ts` `whenPassOpen()`, used by the living fields and the home film, and the CSS hold on arrival entrances. Verify by e2e: entering Contact through the passage, its photograph's opening through the mark starts only after `data-pass-clear`; entering Home, the film has not advanced before clear; a direct visit starts both as today.
  - *Notes:* `lib/ccg-pass.ts` `whenPassOpen()` now holds `LivingField`'s start and the home film's `io.observe`, and `site.css` pauses the page title's rise and the construction drawing's trace until `data-pass-clear`. Tests: Contact's photograph adds its backdrop only after the clear (or at idle); a direct visit opens at once; the home film's `--played` is 0 at the clear.
- [x] 3.4 Verify the page is at its top when uncovered (design, decision 6). An e2e test follows a link from far down Philosophy to Programs and checks that `scrollY` is 0 at `data-pass-clear` and on every frame after it.
  - *Notes:* following the header link from near the foot of Philosophy, `scrollY` is 0 at `data-pass-clear` and in every note after it. The test passes in all projects.
  - *Notes:* the thesis, as sent to the reviewer: the focal moment is the lock, where the two Cs turn ±45° to rest together and a hairline marks it; continuity runs from the page closing onto the pale disc to the next page opening from under it, with the mark passing through its own centre; the feedback is the name; the budget is transform, opacity and one visibility step. Reduced motion is a 160/220 ms dim. `motion-lint` passes.
- [x] 3.5 On the NTFS copy, film normal motion at 1440 and 390 px (the phone through the menu), reduced motion at both, and Philosophy → Contact (the lock, then Contact's photograph opening). Send a fresh `impeccable-motion-reviewer` the request, the thesis, the captures, DESIGN.md's motion rules and the craft-floor path. Apply its fixes and get a verdict pass, two rounds at most. Record each round and every fix in this task's notes.
  - *Notes (11 Dec 2026):*
    - **Before review, from my own look** (`motion/ccg-r1`, first films):
      - the sheet left the old page showing at the sides at 1440 px, so it went to 160vmax;
      - a one-step lift left about 200 ms of near-black, so the mark now passes through the centre;
      - the pass-through faded too late.
    - **Round 1** (fresh `impeccable-motion-reviewer`, `motion/ccg-r1`): fix.
      1. A 15% ghost of the Cs lingered over the new page.
      2. Two mark gestures came back to back on Contact and Programs, with a held close-up between them.
      3. With reduced motion, the dim lifted over a page whose photograph had not arrived.
      4. The phone menu's rows eroded, then black, then the mark popped in.

      The lock, the hairline, the shut picture, the hole's feather and reduced motion's shade were kept.
    - **Fixes:**
      1. The pass-through is gone by 45%, with its scale capped at 1.8.
      2. (a) Fields wait for the passage to end, and a single photograph then opens with no first-turn wait. (b), dropping the field's second 45° turn, was held for the owner.
      3. With reduced motion, the opening waits for the on-screen resting photographs to decode, at most 400 ms.
      4. The menu panel fades with the closing.
    - **Round 2** (`motion/ccg-r2`): 1, 3 and 4 **resolved**. The closing hole was confirmed to end on the pale disc (same centre, within about 2 px). 2a **partial**: the page still held still for 150–230 ms, because the hole kept growing past the corners after the last visible change. Minor: the fading menu's "Philosophy" briefly doubled the page title.
    - **After the two rounds, applied and measured here, not reviewed** (`motion/ccg-r3`):
      - the opening ends at scale 40, just past the farthest corner from a landscape phone to a portrait tablet;
      - the sheet's animation timeline sets `data-pass-ending` at 620 ms, and `whenPassOver` treats that as over;
      - the menu fade is 120 ms.

      Mean frame change: on the phone the field starts on the next frame after the uncovering's last visible change (1104 → 1120 ms), and on Contact there is a single quiet frame (1421 ms). The menu double text is down to about 80 ms. It remains, as a known minor.
- [x] 3.6 Run the motion probe over one passage in Chromium: no more than 12 paints of the passage's parts, and no more than 4 compositor passes in a frame (design, decision 9). Add it to `ccg-passage.spec.ts` as a Chromium-only `@motion` test. Commit ("checkpoint 3").

  - *Notes:* in `ccg-passage.spec.ts` (Chromium): 8 paints of the passage's parts, and at most 3 compositor passes in a frame, measured into Privacy. Philosophy's own photograph opening takes 8 passes with no passage at all (design, decision 13).
## 4. Checkpoint 4 · `/impeccable polish`

- [x] 4.1 Run `/impeccable polish` on the passage across Home, Philosophy, Why, Programs, a program page, The coach, Team, Locations, Contact and Privacy, and on the replaced photographs in their places. Check and record each case:
  - a slow page;
  - a second click while closing;
  - the phone menu open when a link is pressed;
  - the keyboard;
  - Ctrl+click and the middle button;
  - a same-page anchor;
  - 200% zoom;
  - a landscape phone;
  - a tablet (touch, so the still decoration);
  - print, where the passage never prints;
  - into Home with the 3D model slow or missing.
  - *Notes (11 Dec 2026, a production build on the NTFS copy, `scratchpad/ccg-polish.cjs`):*
    - **A slow page** (2.5 s): the passage waits shut, then opens, one passage, 3.8 s in all.
    - **A second click while closing:** one passage, landing on and naming the second link (Locations).
    - **Keyboard Enter:** the passage runs and focus stays sensible.
    - **A same-page anchor:** no passage; it scrolls to the anchor.
    - **Ctrl+click and middle button:** a new tab opens and the page is untouched.
    - **The phone menu:** it fades with the closing.
    - **200% zoom and a landscape phone:** no clipping (2.2).
    - **A touch tablet** (Galaxy Tab S4, through its menu): it runs and ends clean.
    - **Print:** the passage is `display: none`, even mid-passage.
    - **Into Home with the model blocked:** it opens on paint (1.4 s), and the film takes its still fallback.
    - **The replaced photographs in place:** see 1.6.
    - Polish found nothing to change beyond the motion review's fixes (3.5).
    - Known minor residuals:
      - From the open phone menu, the fading "Philosophy" link crosses the page's own title for about 80 ms.
      - With reduced motion, the new page's text can show for a frame or two under the held dim before its photograph decodes.
- [x] 4.2 Remove what polish leaves behind: unused selectors, orphaned imports, and photo files with no place. Verify with `git diff --stat`, and check that every published file has a place via `photo-brief.test.ts`. Commit ("checkpoint 4").

  - *Notes:* `ccg-pass-lift` went with the pass-through, and no selector or import is left unused in the passage or `ccg-pass.ts`. The published photographs all have a place (`photo-files` and `photo-brief` pass, 449 of 449 unit tests). Committed with the polish notes.
## 5. Verify, document, ship

- [x] 5.1 Full gate on the NTFS copy:
  - `next build --webpack` passes;
  - `tsc --noEmit` passes;
  - vitest passes, apart from the known lab-bridge baseline;
  - the full Playwright suite passes in all seven projects.

  Record the numbers here.
  - *Notes (11 Dec 2026, at `90e7a3e`, the code that was pushed):*
    - `next build --webpack` passes.
    - `tsc --noEmit` shows nothing outside the stale generated `.next` types.
    - vitest on `G:`: 56 files, 449 tests passed.
    - The full Playwright suite with `playwright.config.ts` and the test databases, all seven projects: **473 passed, 40 skipped, 0 failed**, in 29.8 min. The push went out at 278 of 513 with no failure, on the owner's word.
- [x] 5.2 Docs:
  - `web/DESIGN.md`, Motion: the passage and its timings; Photography: the replaced frames;
  - `web/PRODUCT.md`: the passage, and the owner's international-photographs decision of 10 Dec 2026.

  Verify `grep -n "Seoul street" web/DESIGN.md web/PRODUCT.md` finds nothing stale.
  - *Notes:*
    - `DESIGN.md`, Motion: the lock is listed among the authored moments, with its own entry (phases, timings, release points, reduced motion, measured budget).
    - `DESIGN.md`, Photography: "International, not local".
    - `PRODUCT.md`: "International photographs" and "Passage between pages".
    - `grep "Seoul street"` finds only the new PRODUCT line that records their replacement.
- [x] 5.3 Show the owner (and ERRY) the captures and the photographs in place. Ask before pushing, and record the go-ahead in proposal.md.
  - *Notes:* the review folder is `CRIMSUN_POOL/ccg-lock-passage-review/` (README, the waiting picture at 1440 and 390, the mark close up, every frame of a phone passage, into Contact, and the photographs in place). The owner said "push"; the go-ahead is recorded in proposal.md.
- [x] 5.4 Push to `main-clean`. Watch ajarin.org until it serves the passage (deploy logs are not reachable). Check there: two passages at 1440 and 390 px, Contact's opening, the closing panel, and Philosophy's photographs. Record the results in this task's notes.
  - *Notes (11 Dec 2026):*
    - **Deploy:** pushed `f6f9a67..26aa5eb`. `/philosophy` served the passage (`ccg-pass__mark`) about three minutes later. `/`, `/philosophy`, `/contact`, `/team` and `/c-suite` answer 200.
    - **On ajarin.org, in Chromium at 1440×900 and 390×844 (touch, through the menu),** Philosophy → Programs and Programs → Contact each go closing, shut, opening, idle. The emblem names "Programs" and "Contact", `scrollY` is 0 at the clear, and at idle nothing of the passage keeps `will-change` or runs.
    - **Photographs:** Philosophy's opening shows `c0070` and the banquet `s0118`. Contact opens on `c0025r2`, the crop with the four colleagues and no Korean signs (screenshot `scratchpad/live3/live-1440-toContact.png`).
- [ ] 5.5 The owner looks at the passage on their Samsung tablet. Leave this task open until they have; an emulator does not count.

## After the archive (11 Dec 2026, owner: "fix flaws then push")

- **The phone menu.** Its words now fade first (70 ms) over the panel's dark ground, and then the panel fades (90 ms). The fading "Philosophy" link no longer lies over the page's title. Filmed: the words are gone by 137 ms, and the page shows from 153 ms with nothing doubled (`motion/ccg-r4/menu-390`).
- **Reduced motion.** The shade now fades almost to the ground (94–98%), so the new page's words and photograph arrive together beneath it, and it lifts over the finished page (`motion/ccg-r4/reduced-390`, `reduced-1440`).
- `motion-lint` passes, and `ccg-passage.spec.ts` passes in all projects: 22 passed, 5 skipped.
