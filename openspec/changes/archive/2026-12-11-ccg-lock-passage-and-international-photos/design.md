## Context

See proposal.md for why. The current state that shapes the approach:

- **The CCG world** (web/DESIGN.md, "World", "Color", "The mark"). The ground is near-black `#030507` with off-white type. The blues are the only colour: outer C `#1088f8`, inner C `#3e9ff8`, pale centre `#70b8f8`. The single family is Archivo, set display 760–800 with tight tracking. The one decorative device is the emblem's construction drawing: hairline circles at the mark's exact radii (outer ring r 72.57–100, inner 32.35–59.94, disc 18.32), the ±45° cuts, and a dial. "Nothing on the site is decoration that the mark does not already contain."
- **The mark already moves** in the living fields. A close-up "opens as the mark": a disc pops, and the two Cs (outer 3 px, inner 2 px, a quarter left open) fade in and turn through the logo's 45° opening to face right. The passage borrows that gesture, so the site has one way of drawing the mark in motion.
- **Motion law** (DESIGN.md, "How motion is drawn"; `tests/unit/motion-lint.test.ts`). Only `transform` and `opacity` animate, plus a discrete `visibility` step. There is no clip-path, mask or filter. Compositor passes are counted (`compositorDuring()`). Touch devices get still decoration, but a bounded transition is allowed.
- **The C-Suite passage** (`CSuiteGate.tsx`, archived change `2026-12-10-c-suite-golf-passage`) is the shipped, reviewed precedent:
  - a phase machine on `html[data-gate]` (idle → closing → shut → opening → idle);
  - the click taken over only for in-section links;
  - the page prefetched while the passage closes and pushed once it is shut;
  - opening two frames after arrival;
  - opening onto wherever the visitor lands, including redirects and Back during the passage;
  - a 6 s give-up;
  - entrances held until `data-gate-clear`;
  - `clear` and `idle` driven by `animationend`, with timers only as a fallback;
  - the hole as a sheet with a round hole, drawn small and grown by `scale`.

  Its lessons apply here too (decisions 5, 6, 11 and 12 there): a shut picture has no entrance; a scaled layer carries no coloured band; phases follow the animations, not the clock; a struck object leaves faster than what struck it.
- **CCG navigation.** `SiteNav.tsx` uses Next `<Link>`. There are eight header links: the logo to Home, Philosophy, Why coaching, Programs, The coach, Team, Locations and Contact. The phone menu is a native `<details>`, and Sign in or Your account is set apart. `html` has `data-scroll-behavior="smooth"`. The open requirement "A navigation shows the new page at once" (motion-stability) requires the new page at its top on its first frame, with no visible scroll.
- **What starts on arrival.** The living fields start from an IntersectionObserver (`lib/living-field.ts`). A single-photograph opening plays once. The home film starts when the hero is on screen (`AssemblyHero.tsx`). Either would play behind a shut passage, unseen, unless it is held.
- **The three photographs** (`photo-brief.json` folders):
  - **`c0025`:** "Contact Us" opening and "Get In Touch" panel. It is tall (1868 × 4000). The shop signs fill its upper half; the four people stand in the lower half, in front of a shopfront window.
  - **`c0078`:** the second photograph of "Philosophy", 1.665 wide. It has Korean signs top right, and the group makes the finger-heart gesture.
  - **`s0102`:** "Values", tall (1024 × 1600). A Korean-text billboard sits middle right; the four men stand in the bottom third under glass towers.

## Goals / Non-Goals

**Goals:**
- A passage that reads as a precise, quiet corporate mark at work, the logo locking, and not as a flourish. It should be as at home in Jakarta, Seoul or London as the mark itself.
- The same reliability as the C-Suite passage: it never covers a page for good, never repeats, opens onto wherever the visitor lands, and stays within the motion and compositor budgets on a tablet.
- Photographs that are neutral as to place and still the site's own people.

**Non-Goals:**
- No shared passage engine between CCG and C-Suite in this change (decision 1).
- No change to how a living field opens, to the home film's sequence, or to the header.
- No new photography, generated imagery or stock.

## Decisions

**1. A CCG component on the C-Suite machine's pattern, not a shared engine.** `CcgPassage.tsx` is mounted once in the CCG layout and repeats the C-Suite phase machine: click capture, prefetch, push when shut, open two frames after arrival, `animationend`-driven clear and end, a fallback timer, a 6 s give-up, and opening on redirect and Back. It differs from the C-Suite only in its link rule (decision 7) and its phase attribute, `html[data-pass]`, with `data-pass-clear` for releasing entrances.
- *Why separate:* `CSuiteGate.tsx` was pushed yesterday and its owner review is still open on the tablet. A refactor under it now would put a shipped passage at risk for a tidier file tree.
- *Why its own attribute:* the CCG and C-Suite layouts never share a page, but the C-Suite head script and its tests read `data-gate`. A separate name means no selector or test of one can ever match the other.
- *Rejected:* a generic `usePassage()` hook used by both. Worth doing once both have settled. It is recorded here as follow-up, not done.

**2. The picture: the emblem, unlocked, on black.** While shut, the passage is the site's ground with the mark centred a little above the middle of the space below the header, at `min(30vmin, 280px)` across. It is drawn as the deck draws it:
- the construction hairlines at the mark's radii in `--ccg-blue` at low opacity, with the two ±45° cuts;
- the outer C, a 3 px stroke in `#1088f8`, and the inner C, a 2 px stroke in `#3e9ff8`, each with its quarter open, as in the living-field mark;
- the pale disc in `#70b8f8`.

The Cs are turned apart: the outer 45° anticlockwise of rest and the inner 45° clockwise, so their openings no longer line up and the mark plainly is not yet whole. Below the mark, the next page's name is set in Archivo 760 at the size of a section heading, `--sc-ink`, with a short blue rule under it like the one under the header lockup. It uses no uppercase tracking (the C-Suite's flag already does that) and no tagline.
- *Why:* the lock is the logo deck's own peak, and the one moment the brand already owns. Turning apart and locking is the most executive thing the mark can do: precise, mechanical and final. Nothing is borrowed from outside the mark.
- *Rejected:* the 3D emblem from the home film (three.js on every navigation is far beyond the budget, and the film is Home's moment); a wordmark reveal (CCG has no second logo, DESIGN.md "The mark"); a light sweep across the mark (a flare, which the owner rejected in the C-Suite doors).

**3. Closing: the page closes onto the emblem's centre, 360 ms.** A sheet of the ground with a lit round hole, drawn small and grown by `scale` (the golf passage's technique), shrinks from past every corner until the hole is the pale disc's size, centred where the disc will be. At `shut` the emblem is shown complete at once. The last of the page becomes the pale disc, and the Cs stand round it. The curve covers most of the page early and settles slowly, as the golf hole did.
- *Why:* continuity. The page itself becomes the mark's centre, so the shut picture is not a cut. The C-Suite closed onto its cup the same way, and that was reviewed.
- The sheet's edge is a dark feather and carries no colour. A colour band in a layer magnified up to a hundred times broke into beads in the golf passage (decision 6 there).

**4. Opening: lock, then open from the centre, about 760 ms.** These are the planned times; `/impeccable animate` tunes them within the spec.

| Part | When (ms) | Motion |
|---|---|---|
| name | 0–180 | lifts 12 px and fades (it is gone before any page shows) |
| outer C, inner C | 0–260 | turn to rest (+45°, −45°), decelerating into the lock (`cubic-bezier(0.16, 1, 0.3, 1)`-like), both arriving together |
| ring | 250–450 | one hairline circle at the outer radius, `scale(1)` → `scale(1.3)`, fading: the lock's click |
| emblem | at 280 | lifts with a 1 ms `visibility` step (`data-pass-clear`; the page's entrance starts) |
| sheet | 280–760 | the hole widens from the pale disc past every corner, slow out of the centre and then quick |

- *Why lock before open:* the spec requires the lock to finish before any page is uncovered. The mark completes, then the next page appears through its centre: the brand is literally the way in.
- *Why the times:* close 360 + open 760 is about 80 ms more than the C-Suite passage, accepted by the owner at that length. No more is spent. The hole's curve starts from the C-Suite's reviewed `cubic-bezier(0.6, 0.05, 0.6, 0.8)` over 480 ms.
- *Rejected:* the Cs turning during `shut` (shut has no known length, and the shut picture has no entrance, decision 5 there); a stagger between the two Cs (it read as a wobble in the living-field mark, where they turn together).

**5. Held entrances.** A small `lib/ccg-pass.ts` exposes `whenPassOpen(fn)`, like `whenDoorsOpen` in the C-Suite. The living fields' start and the home film's start wait on it. CSS holds each page's arrival entrance while `html[data-pass]` is `closing` or `shut`, or `opening` without `data-pass-clear`. Without the passage (a direct visit, Back or Forward, reduced motion ending at once), `whenPassOpen` runs at once.

**6. The page is at its top when uncovered.** The new page is pushed while the passage is shut, so Next's scroll-to-top happens under cover, and the first frame the visitor sees of the page is its top. Smooth scrolling is turned off for the push (as `data-scroll-behavior="smooth"` already does on Next navigations). An e2e test checks that `scrollY` is 0 on the first uncovered frame. This keeps motion-stability's "A navigation shows the new page at once".

**7. Which links get the passage.**
- The rule is a list, `PASSAGE_PATHS`: Home, the seven nav pages, `/programs/*` and `/privacy`.
- Every other path gets a plain navigation: `/login`, `/register`, `/account*`, `/admin*`, password reset, `/c-suite*`, `/office*` and `/lab*`.
- The C-Suite button keeps its own arrival mark and C-Suite passage. It is a cross-layout navigation, and the CCG passage must not cover the arrival's first frame.
- The list lives in `lib/ccg-nav.ts` with the nav's labels and `isCurrent`, so `SiteNav.tsx` and the passage name pages the same way. This is the same move the C-Suite made with `lib/c-suite-nav.ts`.

**8. Reduced motion.** A `::before` shade on the passage fades in over 160 ms, holds while the passage is shut, and lifts over 220 ms. The emblem, sheet and name are `display: none`, as in the C-Suite. The shade is the one exception the motion rules allow ("Darkening is a shade that fades").

**9. Budget.** The moving layers are the sheet, the two Cs, the name, the ring and the passage itself as it shows: six, as in the golf passage. There is no opacity animation over the emblem group (the golf passage's green lift taught that one costs a compositor pass every frame), and `will-change` is set only on the sheet, and only while closing or opening. The probe limits are the C-Suite's: no more than 12 paints of the passage's parts, and no more than 4 compositor passes in a frame.

**10. Photographs: crop first, then swap; the owner chooses from a sheet before anything is built.**
- **Crop** when the result keeps every face whole, has room for the section's words, shows no sign, screen or gesture, and still reads as an executive picture rather than a slice. Crops are recorded in `frame-crops.json` and `closeup-crops.json`, the files the owner's crops already use.
  - `s0102` is the best crop candidate: the lower part, the four men on the plaza under the towers, without the billboard.
  - `c0025`'s people stand in front of a shopfront window whose own lettering may survive a crop, so it is checked at full size.
- **Swap** when no crop qualifies. `c0078` is a swap from the start, because a crop cannot remove the gesture. The candidates are the supplied event and office photographs, never one already on the same page. A short script lists, for each slot, the frames that appear on none of that slot's pages.
  - The "Get in touch" panel closes Home, Philosophy, Why, Programs, every program page, The coach, Team and Locations, so its candidates exclude every frame on any of those.
- **Contact and the panel stay one photograph,** as the owner chose on 7 Dec. Contact has no panel, so it never appears twice on a page.
- **The owner picks from a contact sheet:** for each slot, the crop if one qualifies, and up to three swaps. This happens at a checkpoint before any file is built.
- *Rejected:* removing the photographs and leaving type only (the owner asked for a swap or crop); generated or stock images (the real-photographs-only rule, kept by the owner in planning).

**11. The brief follows.**
- In `photo-brief.json`, the Contact Us, Get In Touch, Philosophy and Values folders name the new frames.
- The three Seoul files move to `Assets/Updated Format/CCG/Removed Parts`.
- `photos-held-back.json` records them with "replaced on the owner's request of 10 Dec 2026 for international, neutral photographs".
- If a photograph is replaced outright, its close-ups and published files go. If it is cropped, it is re-published at the new crop.
- `tests/unit/photo-brief.test.ts` keeps folders and frames together.

**12. Cross-change wording.** In the open change `reduce-ccg-photo-rotation`, "Every closing panel shows the same photograph" changes "the faces of the four people in it" to "the faces of the people in it", in the requirement and in its scenario. The behaviour is unchanged; only the count was tied to `c0025`.

**13. Refinements made while building (11 Dec 2026).**
- **The real mark, not strokes.** The Cs are the flat mark's filled parts (`ccg-mark.svg`): the outer C, and the inner C with its pale wedge. At passage size the stroked Cs of the living-field mark read as a diagram. The filled parts are the logo itself, so the lock is the logo completing.
- **The sheet is the ground.** At `shut` the sheet stays at `scale(1)` with its hole under the pale disc, and the mark and the name stand over it. There is no separate black backdrop. The sheet is 160vmax across, not 80: at 80 a wide screen's sides showed the old page in strips once it had closed onto the disc (filmed at 1440 px).
- **Through the centre.** The mark no longer lifts in one step at 280 ms. That left some 200 ms of near-black while the hole started slowly from the disc. Now, when the lock completes at 260 ms (`data-pass-clear`, from the outer C's `animationend`), the hole widens from under the disc while the mark grows to 2.2 times and fades over 340 ms, mostly gone by two thirds, as if the view went through the logo's centre. A later fade left the blue Cs over the new page's photograph (filmed at 390 px).
- **The compositor is measured into Privacy.** Philosophy's own photograph opening takes 8 compositor passes on a direct visit with no passage, so a passage into it measures the page, not the passage. Into Privacy, the passage peaks at 3 passes; one passage paints its parts 8 times.

## Risks / Trade-offs

- **[Risk] A passage on every navigation makes a content site feel slower.** → The passage stays at about 1.1 s plus loading, the length the owner accepted on the C-Suite; prefetch runs while it closes; it opens two frames after the page paints. If the owner finds it long on CCG's more frequent page changes, the lock can shorten first, then the hole.
- **[Risk] Home is heavy (three.js), so the passage into Home may wait.** → The passage opens on first paint, not on the model's arrival. The film waits on `whenPassOpen`, then follows its own still-emblem fallback (D-17). The 6 s give-up remains as a last resort.
- **[Risk] Two mark gestures back to back:** the passage's lock, then a single-photograph field opening through the mark. → They are different sizes and places, and the field opens only when the visitor reaches it. On Contact, the one page whose opening is first on screen, the field starts after `data-pass-clear`, so the two read as one sequence: the lock, then the photograph opening through it. The motion review is asked to judge exactly this.
- **[Risk] A crop leaves the photograph too small for a whole section.** → The section-width rule already sends it to the side ("The fewer, the larger"; under 1600 px opens to the side). The contact sheet shows each crop at its real place and size before the owner chooses.
- **[Trade-off] Duplicated passage machine.** → Decision 1. It is accepted for now and listed as a follow-up.
- **[Risk] Reversing the owner's 7 Dec choice of `c0025` loses a photograph they liked.** → The owner asked for this. The contact sheet shows the old and new side by side, and the old one is held back, not deleted from the supplied set.

## Migration Plan

1. Photographs first, at their own checkpoint and with the owner's choice. That change stands on its own if the passage is held.
2. The passage, behind nothing. It is a client enhancement with a full no-JavaScript fallback.
3. One push to `main-clean` after the owner has seen the contact sheet and the captures. Watch ajarin.org until it serves the new build, then check the passage at 1440 and 390 px and the replaced photographs.
4. **Rollback:** revert the commits. The held-back photographs are restored from the supplied set by the build script.

## Open Questions

- The exact crop of `s0102` (and of `c0025`, if it qualifies) and the swap choices are the owner's pick at the photograph checkpoint. Any choice satisfies the spec.
- The final millisecond values are settled by the motion review within the spec's order: the lock completes before the page is uncovered.
