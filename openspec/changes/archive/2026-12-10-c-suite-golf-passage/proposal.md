## Why

On 10 December 2026 the owner's side (ERRY) said the C-Suite page passage looks too much like a wedding invitation, and asked for an animation that is golf-themed instead. Today the passage is two carved green-and-gold doors that swing shut over the page and swing open onto the next one, with a flare of light through the seam. Its format is the wedding card's: a gatefold of two leaves meeting at a centre seam, gold filigree (the gebyok lattice), a double gilt border, and a reveal flare. Nothing in it says golf, in a section named C-Suite Business Coaching & Golf.

## What Changes

- The passage between C-Suite pages, and the arrival from CCG's C-Suite button, get a new picture and new motion. This change is written for **direction A, "Hole out"**, the recommended one of the three in the prototype (`CRIMSUN_POOL/c-suite-golf-gate-prototype/prototype.html`):
  - closing: the page closes in on a golf cup, through a lit round hole that shrinks onto the cup;
  - shut: a putting green seen from just above, with faint mown stripes, the green's contour rings and break arrows drawn in gold hairline, the cup, a ball and the pin;
  - opening: the pin is drawn, the ball is putted in, a ring spreads, and the hole widens from the cup until the new page is uncovered.
- **Owner's answers (10 December 2026, task 1.2):** direction **A, "Hole out"**. Q-2: only the passage changes; the hero, the menu and the sign-in page keep the lattice. Q-3: the flag shows the page's name only, with no hole number.
- The flag on the pin names the page the visitor is going to (Home, Program, About, Membership), from the section's nav. On the arrival from CCG's button it says Home.
- The doors' leaves, lattice, gilt frames, shade and flare leave the passage. `Lattice.tsx` stays, because the home hero and the phone menu still use it.
- Nothing else about the passage changes (but see the amendment below). Its phases (`idle`, `closing`, `shut`, `opening`), timings (close 320 ms, open 640 ms, the arrival entrances released at 180 ms, reduced motion 160 and 220 ms, a 6 s give-up), the arrival mark, the head script, and the rules for redirects, Back and Forward all stay as they are. Reduced motion keeps its short dim and lift.
- Wording only: three open changes still say "doors" in pending requirements that are not yet in any main spec. That wording becomes "passage", with their behaviour unchanged:
  - `stabilize-motion-across-browsers-and-devices`: "The C-Suite doors always open onto where the visitor lands" (`motion-stability`);
  - `rename-gg8-to-c-suite-coaching-golf`: the scenario "The doors carry no logo" (`c-suite-site`);
  - `c-suite-seamless-korean-course-photos`: "after a passage through the doors, only as they part" and the scenario "Through the doors to Program" (`c-suite-site`).
- Housekeeping: the layout comment pointing to a `C_SUITE_DESIGN.md` that does not exist now points to `web/DESIGN.md`.

Not changing: the home hero (its carved teak doors photograph and lattice side screens), the phone menu's carving, the sign-in page, the course shots, every CCG page, the static GitHub Pages copy (which leaves out the C-Suite section).

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `c-suite-site`: the requirement "Arriving from CCG's C-Suite button opens through the doors" is replaced by "Arriving from CCG's C-Suite button opens through the passage". The new requirement keeps every scenario's behaviour, says "passage" for "doors", and adds that the shut passage names Home. It is written as REMOVED plus ADDED, because OpenSpec does not let a MODIFIED block rename the scenarios it keeps. A second new requirement, "The passage between C-Suite pages", states which clicks start a passage, that it is drawn as golf with no ornament, that it names the page being opened, and its reduced-motion form.

## Impact

- `web/src/components/c-suite/CSuiteGate.tsx`: new markup inside the existing `.cs-gate` root, and the destination label set on click. The phase machine is unchanged.
- `web/src/components/c-suite/CSuiteNav.tsx`: its "current page" match moves into a helper shared with the gate.
- `web/src/styles/c-suite.css`: the "the gate" section and its reduced-motion block are replaced, and the leaf, shade and flare keyframes removed.
- `web/src/app/(c-suite)/layout.tsx`: the comment only.
- Tests:
  - `web/tests/e2e/c-suite.spec.ts`: `watchGate` reads the new part instead of `.cs-gate__leaf`.
  - `web/tests/e2e/course-shots.spec.ts`: the no-mask check on the gate still holds.
  - `web/tests/e2e/motion-stability.spec.ts`: the D-20 tests pass unchanged.
  - New: a unit test for the label, and an e2e `@motion` test for the flag.
- Docs: `web/DESIGN.md` and `web/PRODUCT.md`.
- Cross-change:
  - The `c-suite-site` main spec exists only on disk. The archive of `c-suite-doors-on-arrival-from-ccg` was never committed, so it has to be committed first (task 0.1).
  - The "doors" wording is edited inside the three open changes named above, not by deltas here: their requirements are not in a main spec yet, so this change cannot modify them.
- Workflow: the motion is built with `/impeccable animate` and finished with `/impeccable polish`. The build, Playwright and motion captures run on the NTFS copy, because `G:` is exFAT.
- Deploy: the usual push to `main-clean`, after ERRY has seen the captures, then a live check on ajarin.org.
  - *Go-ahead (10 Dec 2026):* the review folder (`CRIMSUN_POOL/c-suite-golf-passage-review/`: the doors and the passage side by side at 1440 px, the phone at 390 px, the arrival from CCG, reduced motion, and the shut green at 1440 and 390 px) was put to the owner with the question whether ERRY had seen and approved it; the owner answered "push".

**Amendment (10 Dec 2026, after the first push).** The owner asked for a golf club that swings the ball. A putter now waits poised behind the ball and strikes it as the passage opens. To give the stroke room, the opening grows from 640 to 720 ms and the arrival entrances are released at 260 ms instead of 180 ms; everything else above still holds. See design.md, decision 12, and tasks.md, section 7.
