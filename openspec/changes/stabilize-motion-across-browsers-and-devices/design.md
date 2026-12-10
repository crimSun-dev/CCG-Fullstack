## Context

See proposal.md (Why). The motion surfaces this design touches:

| Surface | Files | Runs on |
|---|---|---|
| Living photographs | `web/src/lib/living-field.ts`, `components/LivingField.tsx`, `styles/site.css` (Living photographs) | Home, `/philosophy`, `/why`, the opening of six inner pages |
| WebGL hero | `components/home/AssemblyHero.tsx`, `components/home/emblem-film.ts`, `app/(ccg)/layout.tsx` (MOTION_GATE) | Home |
| Ambient ground and header | `components/Ambient.tsx`, `styles/site.css` (Living ground) | Every CCG page |
| Scroll engine | `public/vendor/scrollcraft.js` (vendored), `components/home/ScrollStage.tsx`, `styles/scrollcraft.css` | Home |
| Photo light | `styles/site.css` (`ccg-lights-up`, `ccg-drift`) | Home, inner pages |
| C-Suite | `components/c-suite/CSuiteGate.tsx`, `CSuiteScroll.tsx`, `CSuiteMenu.tsx`, `styles/c-suite.css` | Every C-Suite page |

Constraints:
- The repo lives on an exFAT drive (`G:`). Vitest, `tsc` and lint run in place; `next build` and Playwright run only on the NTFS copy.
- Playwright today has two Chromium projects (`desktop`; `narrow` = iPhone 13 on Chromium).
- Next 16.4.6 no longer disables `scroll-behavior: smooth` during navigation unless `<html data-scroll-behavior="smooth">` (`web/node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`).
- The motion requirements in the unarchived changes `update-ccg-site-photos-testimonials-programs` and `c-suite-doors-on-arrival-from-ccg` stay in force. This change adds a capability and modifies none (proposal, Capabilities).

### Defect ledger

**Conf:** C = confirmed by reading the code path. I = inferred from engine behaviour; must reproduce in checkpoint 0 or be dropped with evidence. **Sev:** S1 = deterministic or every visit; S2 = some devices or engines; S3 = cost with a plausible visible effect.

| ID | Where | Cause | Symptom | Conf | Sev |
|---|---|---|---|---|---|
| D-01 | `scrollcraft.css:97`, `app/(ccg)/layout.tsx:32` | `html { scroll-behavior: smooth }` without `data-scroll-behavior` | Every client navigation glides to the top through the new page | C | S1 |
| D-02 | `scrollcraft.js:931-949, 1033-1075`; `ScrollStage.tsx:35-45` | `tick` re-queues rAF forever; `mount()` adds window listeners; nothing tears down | Each return to Home stacks another loop and listener set | C | S1 |
| D-03 | `Ambient.tsx:22-30`; `site.css:1013-1031, 1047-1049` | `--mx/--my` written on `<html>` per pointer frame; full-viewport gradients repaint; `.ambient__grid` animates `background-position` forever, touch too | Constant per-frame paint under every page | C / I | S2 |
| D-04 | `site.css:1034-1036`; `c-suite.css:93-102` | Sticky headers with `backdrop-filter: blur()` over content that moves every frame | Per-frame blur; flicker or stall in WebKit and Firefox | I | S2 |
| D-05 | `scrollcraft.css:380-384` | `.sc-grain::before { inset: -50% }` with live `feTurbulence`, fixed above everything | 4× viewport GPU texture; checkerboard on re-raster | I | S3 |
| D-06 | `app/(ccg)/layout.tsx:32-35` | Dark ground only in the external stylesheet; CCG↔C-Suite are full loads | Possible white frame between root layouts | I | S3 |
| D-07 | `living-field.ts:97, 473-474` | On-screen field keeps server opacity but each body's `alpha` starts at 0; first `draw()` writes `opacity: 0.0x` | On-screen close-ups blink out and fade back on load, reload and navigation | C | S1 |
| D-08 | `living-field.ts:100-103` | `arrives` decided before scroll restoration | Photographs painted at the restored position hide, then rise | I | S2 |
| D-09 | `living-field.ts:317-342` | Disc (static, fading) and plate (moving) both opaque between `POP+0.1` and `POP+0.24` | Double exposure as the photograph blooms | C / I | S3 |
| D-10 | `site.css:1405, 1412` | `will-change` on every close-up and its image, kept while off screen | GPU memory pressure, tile eviction on tablets | I | S2 |
| D-11 | `emblem-film.ts` | No `webglcontextlost` / `webglcontextrestored` handling; poster hidden by `is-live` | Emblem vanishes after context loss or a bfcache restore | C / I | S1 (iOS) |
| D-12 | `site.css:209-222` | Poster and canvas fade over the same 600 ms | Emblem dims mid-handoff | C | S2 |
| D-13 | `AssemblyHero.tsx:82-89, 133-140, 166`; `site.css:811-813, 1089-1090` | Unconditional cue writes; `--field-size` drives width/height; stage-level custom properties; `getComputedStyle` inside the portrait write loop | Main-thread jank on phones | C | S1 (phones) |
| D-14 | `AssemblyHero.tsx:100-116` → `emblem-film.ts:293-310` | Two rAF loops; film eases toward a target that moves every frame | Words and leaders trail the 3D emblem by a frame | C | S2 |
| D-15 | `AssemblyHero.tsx:205-208`; `emblem-film.ts:225-242` | Window `resize` (fires on URL-bar moves) reassigns canvas size even when unchanged | Hitch when the URL bar moves | C / I | S2 |
| D-16 | `app/(ccg)/layout.tsx:18` | WebGL probe on every CCG page before first paint, never released | Slower first paint; leaked context per load | C | S3 |
| D-17 | `AssemblyHero.tsx:233-237` | Model failure flips `data-motion` to `off` after first paint | Large hero layout jump | C | S2 |
| D-18 | `emblem-film.ts:141` | `powerPreference: "high-performance"` | GPU switch on dual-GPU Macs | I | S3 |
| D-19 | `emblem-film.ts` | Shader compile and texture upload on the first visible frames | Hitch at handoff | I | S3 |
| D-20 | `CSuiteGate.tsx:61-67`; `lib/c-suite-access.ts:20-23` | Opens only on `pathname === job.path`; Contact, Apply and Sign up redirect signed-out visitors to sign-in; Back/Forward never match | Doors stay shut for the 6 s give-up | C | S1 |
| D-21 | `c-suite.css:667-691` | `--p` drives `left/right` and `inset`; the hero image is a `will-change` layer scaled to 2.32× | Relayout and large re-raster every scroll frame | C | S1 |
| D-22 | `CSuiteScroll.tsx:44-62` | Read/write alternation per act, every act, every scroll frame, no change check | Layout thrash; judder against compositor scroll on touch | C / I | S1 (touch) |
| D-23 | `c-suite.css:1394-1409, 1664-1671, 3483, 3553, 3607, 365-368` | `clip-path` (and `filter: brightness`) reveals on photographs, one scroll-driven (`.cs-figure img`) | Per-frame photograph repaint: the mechanism `2566cae` removed from the living photographs | C | S1 (tablets) |
| D-24 | `c-suite.css:3534-3545, 3377-3440, 3271, 3511 + 3564` | Titles animate `filter: blur()`; door leaves animate `filter: brightness()` during `rotateY`; the sign-in photograph animates `filter: brightness() saturate()` (`cs-light-in`, 1.2 s; found by the motion lint in task 1.7) | Text re-raster and end snap; leaf and photograph repaint per frame | I | S2 |
| D-25 | `playwright.config.ts:15-19` | Chromium-only; no frame, flash or leak checks | Every row above passed CI | C | S1 (process) |

### Checkpoint 0 findings (3 Dec 2026, on `a9a7d57`)

Measured on the NTFS copy with Playwright 1.64.1: Chromium 1255 headless shell, WebKit 2370, Firefox 157.0 (build 1555). Automated rows come from `tests/e2e/motion-stability.spec.ts` across the six projects that run `@motion`. Hand rows come from a local-only Chromium trace/layer-tree script (`local-verify/measure/` on the copy, not committed). WebKit and Firefox have no trace or layer API in Playwright, so hand rows are Chromium-only.

| ID | Status | Evidence (today's code) |
|---|---|---|
| D-01 | reproduced, all 6 projects | 91 intermediate scroll positions after one CCG navigation (desktop Chromium); 12–90 in the other projects |
| D-02 | reproduced, all 6 | after five Home↔`/team` visits: perpetual frame loops 2→10, window listeners 26→42 (desktop Chromium) |
| D-03 | reproduced (Chromium) | 602 Paint events in 5 s on `/philosophy` with photos paused and nothing moving (desktop and tablet-chromium) |
| D-04 | **dropped: not reproduced** | tablet-chromium at 4× CPU, 3 s steady scroll of `/philosophy`: worst frame 17 ms, 0 over 50 ms, **with and without** the header blur. Headless Chromium renders on a software GPU and WebKit/Firefox expose no frame cost here; no evidence the blur costs a frame. No change is made (open question 2's default is moot). |
| D-05 | reproduced (Chromium) | the grain's `::before` is a 2560×1440 css-px drawing layer at 1280×720 (4× the viewport); on the tablet profile 1424×2276 css px at DPR 2.25 (~16 MP, ~66 MB) |
| D-06 | **dropped: not reproduced** | with the stylesheet held back 3 s, 0.8 s after commit the document had no `<body>` and no stylesheet (parser blocked), and Chromium produced its first screenshot only at 3.29 s, after the CSS. Nothing (white or otherwise) was painted before the ground. WebKit/Firefox not observable here. |
| D-07 | reproduced, all 6 | on-screen page-head close-ups drop from 1.0 to 0.07 within ~190 ms of load on `/philosophy` and `/contact` |
| D-08 | reproduced, all 6 | a reload part-way down `/philosophy` blinks on-screen close-ups to 0.09 |
| D-09 | reproduced on desktop and tablet Chromium, Firefox, tablet WebKit | 7–10 frames with the disc showing while the plate spreads. Desktop and phone WebKit: not reliably observable (the headless field goes still after one opening), so those two projects skip the test until task 3.3. |
| D-10 | reproduced, all 6 | 50 (desktop) / 25 (tablet, phone) close-ups and images far off screen still carry `will-change` on `/philosophy` |
| D-11 | reproduced, all 6 | the still emblem is at opacity 0 two frames after a forced context loss |
| D-12 | reproduced, all 6 | the emblem's combined strength dips to 0.75 (Chromium, Firefox), 0.82–0.93 (WebKit) during the hand-off |
| D-13 | reproduced, all 6 | the construction drawing takes 13–59 different layout sizes in 2 s of film |
| D-14 | reproduced, all 6 | the emblem's progress trails the words' by 0.0048 (Chromium) to 0.0105 (WebKit) |
| D-15 | reproduced, all 6 | three no-op `resize` events cause 12 drawing-buffer size writes |
| D-16 | reproduced, all 6 | `/privacy` creates 1 WebGL context |
| D-17 | reproduced, all 6 | with the model returning 404 the hero changes height from 644 to 1535 px (desktop) |
| D-18 | **dropped: not measurable** | needs a dual-GPU Mac; none available. `powerPreference` stays as it is. |
| D-19 | reproduced (Chromium) | tablet-chromium at 4×: the first frame after `is-live` takes 533 ms, against ~100 ms for later film frames (software WebGL) |
| D-20 | **narrowed** | *Redirect case not reproduced:* in all 6 projects the doors open within 1 s after Contact or Apply redirects a signed-out visitor to sign-in. The router briefly reports the link's own path before applying the redirect, which the gate's exact-path check matches (traced: same document; `/c-suite/contact` then `/c-suite/sign-in`, doors opening 16 ms after landing). Those two tests stay as passing guards. *Back/Forward case reproduced:* intermittent with a fast server (Chromium 1/3, WebKit 2/3, Firefox 0/3), and deterministic on all 6 projects once the destination is slow (held 2 s), which is a phone on a slow network. The doors stay shut past 1 s after Back. |
| D-21 | reproduced, all 6 | the hero plate takes 39–66 layout sizes during a 70-frame scroll |
| D-22 | reproduced, all 6 | 3 `--p` writes per scrolled frame (one per act, moving or not) |
| D-23 | reproduced (Chromium) | `.cs-figure img`'s scroll-driven `cs-part`: 215 Paint events over a 120-frame scroll, against 103 with that animation disabled |
| D-24 | **not shown** (corrected at checkpoint 3: these paints are the same with the filters gone, so they did not come from them; the change was kept as planned) | sign-in arrival (title blur + `cs-light-in`): 37 paints in 1.6 s against 0 once settled; a passage (leaf brightness): 125 paints in 1.6 s |
| D-25 | reproduced | the motion suite did not exist; every row above passed the old Chromium-only CI |

**Decision 13 (photo light):** the `.house-lights` scroll-driven `filter` animation adds **no** paints in Chromium (373 Paint events over a 120-frame scroll with and without it). It stays unchanged, and the motion lint lists it as an allowed exception with this measurement. WebKit could not be measured here; the checkpoint-4 device pass watches it on iPad/iPhone Safari.

**Environment note:** headless WebKit on this Windows machine falls behind enough that a living field switches to its own still fallback after one opening, so WebKit motion tests that need repeated openings cannot run there. Desktop numbers are from a software GPU; real-device recordings (checkpoint 4) remain the sign-off.

### Checkpoint 5 findings: the owner's tablet still stutters (5 Dec 2026, on `dce3d8a`)

The owner reported the tablet still stutters after checkpoints 1 to 4 and `reduce-ccg-photo-rotation`. Every budget above still held. The cause was in what those budgets measure: the main thread, on a software GPU, where the slowed CPU never reaches the compositor. This time the **compositor** was measured: its drawing time per frame (Chromium's software renderer, a proxy for a tablet GPU's fill and bandwidth) and the offscreen passes it draws each frame. Tablet profile (Galaxy Tab S4, 712×1138 css px at DPR 2.25), median of two rounds.

| ID | Mechanism | Evidence | Fix |
|---|---|---|---|
| D-26 | The "touch screen" holds (`2566cae`, decision 10) were gated on the main pointer. The owner's Samsung tablet has a keyboard cover with a touchpad (visible in the owner's photos of the site), and with one attached a tablet can report a fine main pointer. It then got the whole desktop workload: the ground's drift, the close-ups' drift, the pointer light. | Tablet profile reporting a fine pointer: an opening's frames cost 21.6 ms with 7–10 offscreen passes, and only 106 of ~150 frames were drawn; a scroll cost 19.9 ms with 9–11 passes. As a touch-only tablet: 10.4 ms and 4 passes. | One definition for all gates, `src/lib/pointer.ts`: continuous motion only for a mouse and **no touchscreen** (`not (any-pointer: coarse)`); every device with a touchscreen gets the holds. Emulators cannot report a touchscreen with a fine main pointer, so `tests/unit/pointer-gates.test.ts` holds the stylesheet to it. |
| D-27 | On touch screens the ground held still but stayed in separate GPU layers (`will-change` on the two lights and the grid), and the grid's fade drew an extra pass over the whole screen. | Drawn flat: an opening 10.3 → 6.7 ms a frame, a scroll 9.8 → 4.4 ms, one pass fewer. It looks the same, because it does not move. | `will-change: auto` on touchscreens. |
| D-28 | The bar's `backdrop-filter` blur over moving content: an extra pass every frame (D-04, reopened: in checkpoint 0 it was measured on the main thread, where it costs nothing). | Without it: an opening 10.3 → 7.2 ms, a scroll 9.8 → 8.5 ms, one pass fewer. | No blur on touchscreens; the bar is 92% opaque (96% once scrolled) instead of 72% (88%), so content does not show through more than it did. This is open question 2's recommended default. |
| D-29 | The light running along the bar's lower edge (`ccg-comet`, every 9 s) never stops, so the compositor drew every frame on every page, at rest too. | `/programs` with its photograph settled: 179 frames drawn in 3 s with it, 142 without. | Hidden on touchscreens, as with reduced motion. |
| D-30 | The `/why` orbit turns forever (`ccg-turn`, 140 s) while on screen. | Part of the `/why` scroll's cost below. | Held still on touchscreens. |

**Not changed, measured:** the grain (about 0.5 ms a frame), and the soft top and bottom edge of an opened section (one pass during an opening, about 3 ms). The second is what is left of an opening's cost. Removing it would put a hard edge where a photograph meets the page, so it is kept until the device pass shows it matters.

| Tablet profile, compositor per frame (median) | Before (`dce3d8a`) | After | Desktop with a mouse, before → after |
|---|---|---|---|
| A photograph opening on `/philosophy` | 12.4–13.2 ms, 4 passes | 6.2–6.3 ms, 2 passes | 21.2–21.4 → 21.7–21.9 ms, 10 passes both (unchanged) |
| Scrolling `/philosophy` | 10.6–10.7 ms, 3 passes | 2.7–3.5 ms, 1 pass | |
| Scrolling `/why` (orbit) | 11.9–12.2 ms, 3 passes | 2.1–2.2 ms, 1 pass | |

An opening also draws fewer frames (about 130 instead of 150 in its 2.5 s) because the bar's running light no longer makes the compositor draw every frame.

These are software-renderer times on this machine, so they are trends; the pass counts hold anywhere and are asserted by `tests/e2e/tablet-calm.spec.ts` (Chromium), with the compositor probe `compositorDuring()` in `motion-probe.ts`.

## Goals / Non-Goals

**Goals:**
- Every D-row closed by a fix that flips its own failing check, with before/after numbers from the same check in the commit body.
- A harness and a lint that keep the classes of defect from returning.
- Visual parity on a capable desktop: a fix changes how an effect is produced, never what that desktop shows.

**Non-Goals:**
- No new effects, timings or copy. Cadence constants in `living-field.ts:26-34` are frozen.
- No smoothing or scroll-hijack library.
- No change to reduced-motion or no-JavaScript output.
- No Lighthouse scoring beyond the frame metrics below.
- No upgrade of Next, React or three.

## Decisions

### 1. Measure first, behind one falsifiable thesis per D-row
Checkpoint 0 ships the harness and one test per D-row, each expected to fail. The exceptions are D-04, D-05 and D-18, which get a recorded manual measurement here instead. Every I-row must reproduce before its fix starts; a row that does not reproduce is dropped and the evidence is recorded in this file.
- *Why:* the three same-day patches were each validated on one device. MATURE_OPTIMIZATION `RULE-004` and `CHECK-001..003` require a stated, measured thesis.
- *Rejected:* fixing by inspection and checking by eye on one device (the `0f58a55`→`2566cae` loop).

### 2. Three engines, five projects
Add these Playwright projects:
- `desktop-webkit`
- `desktop-firefox`
- `phone-webkit` (iPhone 13 on WebKit)
- `tablet-chromium` (Galaxy Tab S4 with a 4× CDP CPU throttle, the owner's report device class)
- `tablet-webkit` (iPad gen 7)

Motion specs are tagged `@motion` and run on every project. The existing `desktop` and `narrow` projects stay. CDP-only metrics (throttling, `Performance.getMetrics`, layer and paint counts) assert on Chromium projects; behavioural and flash checks assert on all three engines.
- *Why:* FULL_STACK_JS_STRATEGIES `RULE-127`, `TRAP-089`, `TRAP-092`; FULL_STACK_TESTING `RULE-039`, `RULE-062`, `RULE-064`.
- *Rejected:* Chromium with device emulation only. That is D-25.

### 3. Flash detection by per-frame sampling
`tests/e2e/motion-probe.ts` installs an init script that records, every animation frame from first paint:
- computed opacity and the bounding box of named selectors;
- `scrollY`;
- the number of rAF callbacks and window listeners. Counting `requestAnimationFrame` and `addEventListener` through wrappers is test-only.

Assertions:
- Any sampled element visible in the first frame stays at opacity ≥ 0.95 until input.
- The hero poster stays at 1 until the canvas reaches 1.
- `scrollY` takes no intermediate value after a navigation.
- Callback and listener counts after N navigations equal the first visit.

Screenshot comparison is used only at rest, with moving regions masked (FULL_STACK_TESTING `RULE-036`, `RULE-037`, `TRAP-024`).
- *Rejected:* recorded-video review as the CI gate. It stays the manual sign-off in checkpoint 4.

### 4. Compositor-only motion, enforced by a lint
`tests/unit/motion-lint.test.ts` parses `site.css`, `scrollcraft.css` and `c-suite.css`. It fails on:
- `clip-path`, `filter`, `backdrop-filter`, `background-position`, `mask*`, or a layout property (`width`, `height`, `top`, `right`, `bottom`, `left`, `inset`, `margin*`, `padding*`) inside `@keyframes`, `transition` or `transition-property`;
- `var(--p)`, `var(--field-size)`, `var(--hero-p)` or another per-frame property used in a layout property.

An allow-list in the test names each exception with a reason. The first entries are the button-sized hover wipes `.btn::before`, `.nav-signin::before` and `.lab-launch__button::before`. During checkpoints 0 to 2 the current C-Suite violations live in an expected-failure list that must be empty by the end of checkpoint 3.
- *Why:* the `2566cae` lesson existed only as a commit message and was repeated in `c-suite.css`. FULL_STACK_TESTING `CHECK-028` puts an unsupported-feature lint in the build.
- *Rejected:* a DESIGN.md note alone.

### 5. Reveals move content under a fixed shape
- **`clip-path` reveals (D-23)** become a container with a fixed shape (its existing static `clip-path` polygon or `overflow: hidden`), whose content moves (`transform`) and fades (`opacity`). This is the `2566cae` disc technique.
  - `cs-grow` becomes a fixed circle mask whose content scales from 1.08 and fades in.
  - `cs-part` becomes two half-width panels sliding apart over the image.
  - The listing wipe becomes a full-width cover that translates out.
  - The menu curtain becomes `transform: translateY()` on the panel inside an `overflow: hidden` frame.
- **Brightness changes (D-23, D-24)** become an overlay pseudo-element whose `opacity` animates.
- **The blur-in title (D-24)** becomes opacity + translate.
- **The C-Suite hero doorway (D-21)** keeps a fixed-size opening and plate, sized for the fully open state:
  - the screens translate (they already do);
  - the plate is placed with `transform: scale()` and `translate` from its open-state box, computed from `--p`, never with `left/right/inset`;
  - the image keeps its own `scale` layer.

*Rejected:* `will-change: clip-path` or `will-change: filter`. Neither makes those properties compositor-run in every engine, and both pin extra layers.

### 6. Scroll-linked progress: batch, dirty-check, cull
`CSuiteScroll` keeps an IntersectionObserver set of acts within one viewport of the screen. Each frame it:
1. reads every live act's rect;
2. computes `--p`;
3. writes only values that moved by ≥ 0.0005.

The narrow-screen `data-act-narrow` path is unchanged. CSS scroll-driven animation (`animation-timeline: view()`) may replace the JS for an act only where checkpoint 0 shows it compositor-run in Chromium and WebKit; the JS path stays as the fallback (Firefox).
- *Why:* GAME_PROGRAMMING_PATTERNS `RULE-086` (dirty flag) and FULL_STACK_WEB_DEV_GUIDE `RULE-049` (batch DOM writes), both applied by inference to styles.
- *Rejected:* a smooth-scroll library. It hijacks the scroll and fights reduced motion and accessibility.

### 7. One loop per surface; write only changed values
**Hero:**
- `film.setProgress` + film rAF is replaced by a synchronous `film.renderAt(p)` called inside AssemblyHero's frame. Film easing toward a moving target goes away (D-14); progress already advances on real time.
- Cue styles are written only when the rounded value changed.
- Portrait `paddingLeft` is read once per resize.
- `--field-size` stops driving `width/height`: `.hero__field` and `.hero__ripples` get a fixed size and `scale` from a ratio. Custom properties move from the stage to the two elements that read them (D-13).

**Living field:**
- When `arrives` is false, each body starts at the drawn state (`alpha` 1, `size` 1, `oy` at its parallax position), so the first `draw()` is a no-op (D-07).
- `arrives` is computed after the first `requestAnimationFrame` following mount. This is after Next's scroll restoration and before the field's first draw (D-08).
- The plate holds `zoomed` until the disc reaches opacity 0, then spreads; the timing constant `OPEN` is unchanged (D-09).
- `will-change` moves to a class set while the field intersects the viewport (D-10).

Frame deltas stay clamped (GAME_PROGRAMMING_PATTERNS `RULE-046`).

### 8. Every loop and listener has an owner and a teardown
`scrollcraft.js` gets a marked patch:
- `mount()` records every listener it adds and returns `destroy()`, which removes them and stops its loops;
- `tick` stops re-queuing while no playhead is live and restarts when one becomes live.

`ScrollStage` calls `destroy()` on unmount. The patch is described in `public/vendor/SCROLLCRAFT_PATCHES.md`, and `tests/unit/scrollcraft-patch.test.ts` fails if a re-vendored copy drops the patch markers.
- *Why:* REACT_19 `RULE-027` (REACT_19_POOL_MODULE.md); SUNNYSIDE `PROGRESS-002`; MERGE_CATS `PROGRESS-004`.
- *Rejected:* a wrapper that intercepts `window.addEventListener` during `mount()`. It is fragile and hides the real fix.
- This resolves the "vendored untouched" note in `ScrollStage.tsx:5`; see open question 6 in proposal.md. A leak that compounds per navigation outranks re-sync convenience.

### 9. WebGL lifecycle is explicit
- **Context loss:** `webglcontextlost` calls `preventDefault()`, removes `is-live` (the poster returns) and stops the loop. `webglcontextrestored` rebuilds the film. `pageshow` with `persisted` checks `renderer.getContext().isContextLost()` and takes the same path (D-11).
- **Before `is-live`:** `renderer.compile(scene, camera)` and `renderer.initTexture()` for each map (D-19).
- **Resize:** `resize()` returns early when width, height and capped DPR are unchanged, and the trigger becomes a ResizeObserver on the stage (D-15; MERGE_CATS `RULE-005`).
- **GPU choice:** `powerPreference: "default"` (D-18).
- **Hand-off:** the canvas fades in over an opaque poster; the poster hides on the canvas's `transitionend` (D-12).
- **Probe:** MOTION_GATE runs only for Home. Its path check uses the Pages `basePath` from `next.config.mjs`; the alternative is an inline script at the top of the hero section, chosen in implementation for whichever keeps the decision before first paint. It releases the probe context with `WEBGL_lose_context` (D-16).
- **Model failure (D-17, default for open question 3):** a model that fails, or has not loaded within 8 s, leaves the film-mode geometry in place and shows the poster plus the final lockup and lines, instead of switching to the still layout. If the owner chooses today's switch, only the fallback branch changes.

### 10. The ambient ground costs nothing at rest
- `--mx/--my` are written on `.ambient` and `.site-head` instead of `<html>`.
- The grid becomes an oversized tiled layer moved by `transform`, not `background-position`.
- `.sc-grain::before` becomes `inset: 0` with a pre-rendered tile `src/styles/grain.png` (≤ 20 KB, generated once from the current noise parameters). *Changed in task 2.6:* the tile lives beside the stylesheet, not in `public/brand/`, because the GitHub Pages copy only rewrites `"/brand/` paths in five named files; a relative `url()` is emitted by the bundler with the right base path on both hosts.
- Defaults for open questions 1 and 2:
  - on `(hover: none), (pointer: coarse)` the grid and glows hold still;
  - the header drops `backdrop-filter` and keeps its ≥ 88% background.
- The C-Suite menu panel's `top: var(--cs-header)` resolves to the same place against the viewport once the lintel has no blur. It is verified at 390 px.

### 11. Navigations land on their first frame
- Add `data-scroll-behavior="smooth"` to CCG's `<html>` (D-01).
- Add an inline `<style>` in each root layout's `<head>`: `html{background:#030507}` for CCG and the forest ground for C-Suite. The ground then exists before the stylesheet arrives (D-06).

### 12. The doors open on wherever the visitor lands
A job records the pathname it left, and any pathname change after the push counts as arrival. That covers a redirect target, because `usePathname` reports the final path.

A `popstate` while the job is closing or shut cancels it and opens at once. The 6 s give-up remains the last resort (D-20). This strengthens, and does not contradict, the unarchived `c-suite-site` requirement "the doors SHALL never leave the page covered".

### 13. Photo light (`ccg-lights-up`)
Checkpoint 0 measures whether the scroll-driven `filter` animation repaints per frame in Chromium and WebKit. If it does not, it stays unchanged. If it does, the default for open question 4 applies: a dark overlay whose opacity lifts with the same timeline replaces brightness. The motion count stays two.

### Changes to these decisions made while implementing checkpoint 2
- **Decision 7:** `arrives` is still decided at mount (D-08 had D-07's cause), and a close-up's scroll depth eases in from rest. The hero's custom properties stay on the stage, because the glow is the stage's `::before`.
- **Decision 9:** the head script checks that the WebGL API exists and creates no context on any page, instead of a probe on Home that is released. A restored context is redrawn by three.js, not rebuilt. Preparing the shader and textures is not enough for D-19: the film also waits on a GPU fence, because drawing only queues the work. `powerPreference` is unchanged (D-18 was dropped).

### Changes to these decisions made while implementing checkpoint 3
- **Decision 5:** the straight wipes keep their look exactly, with a frame and its contents sliding opposite ways, so the menu and the listing each gained a wrapper. The centre-opening photographs use two flat panels. `cs-grow` became a picture growing from its pin with a fade, and titles lost their blur: the two visible differences.
- **`C_SUITE_DESIGN.md` does not exist** and never has (it is only named in a code comment). The rendering rules for both sites are in `web/DESIGN.md`, "How motion is drawn".

### Budgets (calibrated in checkpoint 0, then enforced)

Baselines measured 3 Dec 2026 on `a9a7d57` (task 1.8; Chromium figures are headless with a software GPU, tablet-chromium = Galaxy Tab S4 profile at 4× CPU).

| Metric | Project | Baseline (today) | Budget | Basis |
|---|---|---|---|---|
| Worst frame during a living-photo turn (`/philosophy` page head) | tablet-chromium | 17 ms | ≤ 34 ms | `332d41c` measured; holds headless already, kept as a guard |
| Frames over 50 ms in a 240-frame steady scroll of `/philosophy`, `/c-suite` | tablet-chromium | 0, 0 | 0 | spec "Scrolling never relayouts photographs" |
| Frames over 50 ms in a 240-frame steady scroll of `/` (hero film on screen) | tablet-chromium | 39 of 39 frames (~117 ms each) | trend: must fall; final number recorded in task 5.2 | software WebGL makes an absolute budget a guess (`FULL_STACK_TESTING RULE-002`) |
| Style recalcs per 10 s idle, photos paused (`/philosophy`) | tablet-chromium | 601 | ≤ 20 | spec "A page at rest costs nothing" (D-03) |
| Layouts per 10 s idle, any page | tablet-chromium | 0 (`/philosophy`) | ≤ 16 | `332d41c` measured |
| Paint events per 5 s idle, photos paused | desktop, tablet-chromium | 602 | ≤ 2 | spec "A page at rest costs nothing" (D-03) |
| Opening plate area | all | ≤ 2× section (existing guard) | ≤ 2× section and ≤ 5 MP | `332d41c`, `PLATE_BUDGET` |
| Perpetual frame loops / window listeners on `/team` after 5 Home↔`/team` visits | all | 2→10 / 26→42 | equal to first visit | spec "Browsing does not accumulate work" (D-02) |
| Doors open after Back during a slow passage | all | > 1 s (stays shut to the 6 s give-up) | ≤ 1,000 ms | spec "The C-Suite passage always opens…" (D-20) |
| Lowest opacity of an on-screen photograph before input | all | 0.07 | ≥ 0.95 | spec "Nothing visible at first paint blinks" (D-07, D-08) |
| Emblem strength during the hand-off | all | 0.75–0.93 | ≥ 0.95 | spec "Hand-offs never dim or double" (D-12) |
| `--p` writes per scrolled frame on `/c-suite` | all | 3 | ≤ 1.2 | D-22 |

#### Final run (4 Dec 2026, `1544cde`, same profile and machine)

| Metric | Before | After | Budget |
|---|---|---|---|
| Worst frame during a living-photo turn | 17 ms | 17 ms | met |
| Frames over 50 ms, steady scroll of `/philosophy`, `/c-suite` | 0, 0 | 0, 0 | met |
| Layouts per scrolled frame on `/c-suite` | 0.41 | 0 | (recorded) |
| Frames over 50 ms, steady scroll of `/` with the hero film on screen | all, ~117 ms each | all, ~117 ms each | **not met** |
| Layouts per scrolled frame on `/` | 1.2 to 1.7 | 0.17 | (recorded) |
| First film frame after the hand-off (D-19) | 517 to 650 ms | 150 to 200 ms | (recorded) |
| Style recalcs per 10 s at rest | 601 | 2 | met |
| Paints per 5 s at rest | 602 | 0 | met |
| Grain layer on the tablet profile | 1424x2276 css px | no layer of that size; at most the viewport | (recorded) |

Home's frame time did not fall: here the 3D scene is drawn by a software renderer, which costs more than everything this change removed. Whether Home scrolls more smoothly while the film plays can only be seen on real devices (task 5.3). The pass or fail rows (loops and listeners, doors, opacity, hand-off strength, `--p` writes, plate area) are asserted by the e2e suite on every project and pass.

Budgets are tracked as trends first (FULL_STACK_TESTING `RULE-002`). If a calibrated baseline differs, record the measured value and run date here and enforce that.

### File changes
- **New:**
  - `web/tests/e2e/motion-probe.ts`
  - `web/tests/e2e/motion-stability.spec.ts`
  - `web/tests/unit/motion-lint.test.ts`
  - `web/tests/unit/scrollcraft-patch.test.ts`
  - `web/public/vendor/SCROLLCRAFT_PATCHES.md`
  - `web/src/styles/grain.png` (was `public/brand/grain.png`; see decision 10)
- **Modified:**
  - `web/playwright.config.ts`
  - `web/public/vendor/scrollcraft.js`
  - `web/src/components/home/ScrollStage.tsx`, `AssemblyHero.tsx`, `emblem-film.ts`
  - `web/src/components/Ambient.tsx`, `LivingField.tsx`
  - `web/src/lib/living-field.ts`
  - `web/src/app/(ccg)/layout.tsx`, `web/src/app/(c-suite)/layout.tsx`
  - `web/src/components/c-suite/CSuiteGate.tsx`, `CSuiteScroll.tsx`
  - `web/src/styles/site.css`, `scrollcraft.css`, `c-suite.css`
  - `web/DESIGN.md`, `C_SUITE_DESIGN.md`

## Risks / Trade-offs

- **[Emulated profiles are not real GPUs; layer memory and compositor behaviour differ on real devices]** → checkpoint 4 requires a recorded-video pass on real devices (FULL_STACK_TESTING `RULE-063`). A unit or emulated result never ticks a device task (HANLIM `MISTAKE-011`).
- **[CDP metrics exist only in Chromium, so WebKit and Firefox regressions in frame cost go unmeasured in CI]** → behavioural and flash checks still run there, and the real-device pass covers Safari and Firefox.
- **[Frame sampling via `requestAnimationFrame` can miss a frame the compositor showed]** → sample both rAF and a `PerformanceObserver` for long animation frames where available; treat the probe as a lower bound and keep the video sign-off.
- **[Timing-sensitive e2e tests may be flaky under CI load]** → assertions use thresholds and trends, not exact frames (FULL_STACK_TESTING `TRAP-025`). Each motion test retries once and records its samples as an artifact.
- **[The vendor patch drifts from upstream ScrollCraft]** → the patch is small, marked and documented, and guarded by `scrollcraft-patch.test.ts`.
- **[Replacing `clip-path` reveals changes how they look]** → each replacement keeps the same shape, direction, duration and easing. Checkpoint 3 compares at-rest and mid-reveal screenshots on desktop Chromium against the current build, with a tolerance.
- **[Dropping header blur on touch slightly changes the bar's look on phones]** → the bar is already ≥ 88% opaque when scrolled; open question 2 lets the owner keep it.
- **[More Playwright projects lengthen the e2e run]** → only `@motion` specs run on the three new engines; the rest stay on `desktop` and `narrow`.
- **[Overlap with the unarchived photos change, which edits the same stylesheets]** → open question 5. The default lands this change first, and the photos change's remaining Impeccable tasks run on the stabilised site.

## Migration Plan

1. Install browsers on the NTFS copy and CI: `npx playwright install webkit firefox`.
2. Land checkpoints 0 to 4 as separate commits on `main-clean`. Each commit is self-contained and leaves the suite green except the checkpoint-0 tests marked as expected failures until their fix lands.
3. Deploy to Hostinger from `main-clean` after checkpoint 4 (no environment variables or database changes).
4. **Rollback:** each checkpoint is an independent commit. Revert the offending one; the harness and lint remain and will show what regressed.

## Open Questions

Each owner decision is listed in proposal.md (Open questions) with a recommended default, and the decisions above apply that default. None changes the task breakdown, only which branch of a task is built. Questions that can be answered later without changing the plan:
- The exact WebKit and Firefox versions Playwright 1.64 ships (recorded in checkpoint 0).
- Which real devices are available for the checkpoint 4 sign-off (open question 7).

**Wording edit (10 Dec 2026, from `c-suite-golf-passage`).** The page-transition doors were replaced by a golf passage, so this change's pending requirement text says "passage" where it said "doors". Behaviour is unchanged.
