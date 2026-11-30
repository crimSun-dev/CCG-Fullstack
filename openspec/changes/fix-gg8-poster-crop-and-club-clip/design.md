## Context

See proposal.md (Why) for the two defects. Relevant current state in `web/src/styles/gg8.css`:

- **Listing card.** `.gg8-listing` is a 2-column grid (`420px 1fr`) above 960px and a single column at ≤960px. `.gg8-listing__photo` is the positioning box. Its `img` is absolutely positioned with `object-fit: cover`. At ≤960px the box gets `aspect-ratio: 4 / 3` and the image `object-position: 50% 30%`. Both poster files (`/gg8/poster-800.webp` 800×1099, `/gg8/poster-1600.webp` 1070×1470) have ratio 0.728. A 4:3 box hides 45% of the poster's height: 14% at the top (the crest) and 31% at the bottom.
- **Club act.** `.gg8-club` is 300svh tall. Its `.gg8-stage` is `position: sticky; height: 100svh; overflow: hidden`, a flex column: header padding (96px), `.gg8-club__head` (40px top padding plus the ~45px plate), then `.gg8-track` (`flex: 1`, padding 36/56). The track is a flex row: the intro column plus three pillars, each `grid-template-rows: 1fr auto` (picture, then body). The track has the default `min-height: auto`, so it can never be shorter than its tallest child, the intro (estimated ~510px at 1440 wide). Total need ≈ 96 + 85 + 92 + 510 ≈ 783px. Below that the track overflows and the stage clips it. All pillars stretch to the intro's height, which is why the pictures look large and the text is cut.
- **Scroll driver.** `Gg8Scroll.tsx` writes `--p` per act and `--travel` (track `scrollWidth − stage.clientWidth`, 0 at ≤960px). It does not read heights and is documented as never touching layout.
- **Existing fallback.** The reduced-motion block and the `html:not(.gg8-live)` block already define the unpinned club: act `height: auto`, stage `position: relative; height: auto; overflow: visible`, track `flex-wrap: wrap; width: auto; transform: none`, pillar picture `aspect-ratio: 4 / 3`.
- **Precedent.** The city act already copes with short heights (`min-height: 0` plus a scrolling course list), and the file has no `max-height` media queries yet.
- **Not measured live.** The app could not be run for this plan: Turbopack cannot create junction points on the G: drive, and the webpack dev server needs generated Prisma modules. The heights above are estimates from the CSS and the device screenshots. Task 1 measures before any thresholds are fixed.

## Goals / Non-Goals

**Goals:**
- A CSS-only fix in `gg8.css`. No markup or driver changes.
- One rule set for the poster, shared by `/gg8/membership` and the `/gg8` offer act.
- The club pan degrades in steps: full layout, then compact, then unpinned. It never clips.

**Non-Goals:**
- **The desktop poster column (>960px).** It also uses `cover`. Estimated crop there: about 10% per side on the home card and up to 20% per side on the longer membership card. The title spans roughly the middle 63% of the poster, so it should survive. Task 4.3 checks this. If the title is cut, that is a separate change.
- **`100svh` vs the visible height.** When the mobile toolbar hides, a strip of page shows below the stage. That is intended (a stable height) and unchanged.
- **Hero and city acts on short viewports.** Not reported. City already scrolls its list.
- **Copy, images, the phone layout of the club.**

## Decisions

### 1. Poster: give the box the poster's ratio instead of changing the fit
At ≤960px, `.gg8-listing__photo` gets `aspect-ratio: 1070 / 1470`, `width: min(100%, 440px)` and `justify-self: center`. The `object-position` override goes away. With the box at the image's own ratio, `cover` crops nothing (at most a sub-pixel), and the existing absolute-image setup and the `gg8-part` clip-path entrance keep working unchanged.

- *Alternative: `object-fit: contain` in the 4:3 box.* It shows the whole poster but with forest bars on both sides, and leaves a small poster in a wide box. Rejected.
- *Alternative: a flow image with `height: auto`.* It needs the absolute positioning removed and width/height attributes on the shared `Img`. That is a larger change for the same result. Rejected.
- *Why 440px:* it matches the 420px desktop column plus a little. On phones the card is narrower, so the poster fills it. On a 768px portrait tablet the card would otherwise make the poster about 1,020px tall.
- The ratio is written once, with a comment naming the poster file, so replacing the poster means updating one number.

### 2. Club: hold the track to the stage (`min-height: 0`)
`.gg8-track` gets `min-height: 0` in the base rule. The track then gets exactly the stage's remaining height. The pillar rows (`1fr auto`) give the body its natural height, and the picture absorbs any shortfall. Text is never pushed out; only pictures shrink. This alone fixes pillar clipping wherever the intro fits.

- *Alternative: `overflow-y: auto` on the stage or the pillars.* Nested scrolling inside a scroll-pinned act fights the page scroll. Rejected.

### 3. Club: a compact step for short wide viewports, set by height queries
`@media (min-width: 961px) and (max-height: 860px)` tightens only the club act:

| Setting | Current | Compact |
|---|---|---|
| `.gg8-club__head` top padding | 40px | ~16px |
| `.gg8-track` padding | 36 / 56 | ~20 / 28 |
| intro gap | 18px | ~10px |
| intro h2 | `clamp(36px, 3.6vw, 56px)` | a height-aware clamp, e.g. `clamp(28px, 6svh, 56px)` |
| intro lead | 19px | ~17px |
| `.gg8-pillar__body` padding | 26/30 | ~18/22 |
| `.gg8-pillar h3` | 34px | ~28px |

Estimated need drops to about 595px of `svh`, so the pinned pan fits landscape tablets (~720–760px) and 1366 × 768 laptops (~650px visible).

- *Alternative: a driver fit check (JS sets `data-unpinned` when `track.scrollHeight > stage`).* It is adaptive to copy changes. But it makes the driver decide layout, against its documented contract, and it flashes the clipped layout until hydration. Rejected; the e2e check (task 5) catches copy growth instead.

### 4. Club: unpin below a floor, reusing the existing plain layout
`@media (min-width: 961px) and (max-height: 620px)` applies the reduced-motion club rules to `.gg8-club` only: act height auto, stage relative/auto/visible, track wrap with no transform, pillar picture 4:3. The driver needs no change: it may still write `--travel`, but `transform: none` ignores it. `--p` on an unpinned act has no visual effect on the club.

- *Why not the phone stack:* at 1024px+ wide, a 100%-wide card with a 4:3 picture would be over 700px tall. The wrapping layout keeps the cards at their 560px width.
- *Thresholds: 860 / 620, set from measurement.* Planned as 860 / 640 provisionally. Measured: the full layout needs ~821px and the compact intro fits its box down to ~580px, so the floor moved to 620. The rule: the compact step starts below the smallest height where the full layout still fits, and the floor sits about 40px above the smallest height where the compact layout fits.

### 5. Header: let the signed-in sentence flex, tighten the row on narrow desktops (added)
Measured before the fix: signed out, the header ran 70px past the screen at 961px and 9px at 1024px. Signed in (with "Rina Wijaya"), it ran 336px over at 961px and 29px at 1280px, and fit only from ~1310px. Above 960px the signed-in sentence becomes `white-space: normal` with `min-width: 14ch`. Flexbox then shrinks only that sentence: the brand, the links and the buttons cannot go below their own widths. The sentence takes the room left in the row and wraps only when it must, so any name length works with no fixed width. Between 961px and 1360px the row's gaps (32 → 20, links 30 → 20) and the brand (66/53 → 54/44px) are set tighter, which fits the signed-out row from 961px. Signed in at 1100px or narrower, the wordmark image is hidden through `.gg8-lintel:has(> form.gg8-who)`; the emblem stays, and the link keeps the club's full name as its label.

- *Alternative: move the phone menu's breakpoint up to ~1310px.* It hides the links for everyone on laptops and tablets to fix a signed-in-only problem, and the menu's ~200 lines of CSS sit in the 960px block. Rejected.
- *Alternative: the shorter phone wording ("Signed in as {name}.") on desktop.* It changes copy that `gg8.spec.ts` asserts, and it still overflows with a long name. Rejected.

## Risks / Trade-offs

- **[Risk]** The estimated heights are off, so a threshold lets clipping through at some height. → **Mitigation:** task 1 measures first. Task 5's e2e check sweeps heights from 600 to 900 in 20px steps at 1280 and 1440 wide, not just the named sizes.
- **[Risk]** Longer copy (e.g. the Indonesian line or the format chips) later makes the intro taller and reopens the clip. → **Mitigation:** the e2e check fails on any overflow at the named sizes. A comment beside the thresholds says they depend on the intro's height.
- **[Trade-off]** On very wide, very short windows the club becomes a plain wrapped layout instead of the pan. This is acceptable: content beats motion, and it matches reduced motion.
- **[Risk]** `justify-self: center` with a capped width puts empty forest panels beside the poster on portrait tablets. → **Mitigation:** this sits inside the card's gold frame and matches the dark-panel look. Task 4 includes a visual check at 768 × 1024.

## Migration Plan

CSS-only. It deploys with the normal `main-clean` push. To roll back, revert the commit. No data or config changes.
