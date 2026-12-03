## Why

Effects on the CCG site and the C-Suite section stutter, flash or glitch on some devices and browsers. On 3 Dec 2026 the living photographs were patched three times in 16 hours (`0f58a55`, `332d41c`, `2566cae`). Each patch followed the next device the owner reported and was checked on one emulated device. Reading every motion surface end to end found 25 causes (ledger in design.md). Some are deterministic on every visit:
- a first-frame blink of on-screen photographs on every inner page;
- a smooth-scroll glide on every page change;
- a scroll engine that stacks another copy each time a visitor returns to Home;
- C-Suite doors that stay shut for 6 s after a sign-in redirect.

Playwright runs in Chromium only, so none of these can fail CI today. This change fixes the causes and installs the measurement that would have caught them.

## What Changes

- **Measurement first.** Add WebKit and Firefox Playwright projects with phone and tablet profiles. Add a shared motion probe that samples each frame for flashes and scroll position, reads Chromium's frame, layout and paint metrics under CPU throttling, and counts frame loops and window listeners. Write one test per recorded cause before its fix. Causes inferred from engine behaviour must reproduce before they are fixed; any that do not are dropped with the evidence recorded.
- **A build-failing motion lint.** Stylesheets may not animate or transition `clip-path`, `filter`, `backdrop-filter`, `background-position`, masks or layout properties, nor feed a per-frame custom property into a layout property. A short allow-list covers button-sized hover wipes.
- **Cross-cutting fixes.**
  - Client navigation lands on its first frame (no smooth-scroll glide).
  - Each document's ground colour is set before its stylesheet loads.
  - The vendored scroll engine gains a documented teardown and stops its idle frame loop.
  - The ambient ground and header light move to compositor-only work, scoped to the elements that show them.
  - The grain overlay becomes a small static tile.
- **CCG living photographs.**
  - Close-ups on screen at load keep their server state, with no blink.
  - The arrival decision waits for scroll restoration.
  - The opening's disc-to-photograph hand-off never shows two copies.
  - Layer hints are released while a field is off screen.
- **CCG hero.**
  - A lost graphics context brings the still emblem back.
  - Poster to film becomes a sequential hand-off with no dimming.
  - One frame loop per frame, writing only changed values.
  - No canvas reallocation when the phone's URL bar moves.
  - The WebGL probe runs on Home only and is released.
  - Shaders and textures are prepared before the film shows.
- **C-Suite.**
  - The doors open on wherever the visitor lands (a redirect, Back or Forward).
  - The hero doorway widens by transforms instead of resizing the photograph.
  - The scroll driver batches reads and writes and updates only acts near the viewport.
  - Every `clip-path`, brightness and blur reveal becomes moving content under a fixed shape, or an overlay fade.
- **Docs.** DESIGN.md and C_SUITE_DESIGN.md "Motion" state the rendering rules and the lint.

Unchanged by decision:
- Living-photo cadence and shuffle.
- No drift on touch screens.
- The disc-and-Cs opening.
- Doors only on arrival from CCG's button and between C-Suite pages.
- Reduced-motion and no-JavaScript behaviour.
- At most two photographic light motions.

Nothing a capable desktop shows today changes, apart from the glitches.

## Capabilities

### New Capabilities
- `motion-stability`: how motion behaves on every CCG and C-Suite page across engines and devices. This covers:
  - no blink at first paint;
  - hand-offs that never dim or double;
  - navigation that lands on its first frame;
  - doors that always open onto the landing page;
  - scrolling without photograph relayout;
  - a page at rest that costs nothing;
  - no accumulated work across navigations;
  - surviving a lost graphics context;
  - the three-engine, three-profile check.

### Modified Capabilities
None. The motion requirements this change touches (`ccg-public-site` "Living photograph fields" and "Photographic motion is limited", and `c-suite-site` "Arriving from CCG's C-Suite button") live in three unarchived changes. Those are `update-ccg-site-photos-testimonials-programs`, `rename-gg8-to-c-suite-coaching-golf` and `c-suite-doors-on-arrival-from-ccg`, and none of these capabilities is in `openspec/specs/` yet. Every new requirement here is ADDED under `motion-stability` and is compatible with those requirements as written. So archive order cannot corrupt them, and no MODIFIED delta depends on an unarchived spec.

## Impact

- **Code (web/):**
  - `playwright.config.ts`;
  - `public/vendor/scrollcraft.js` (marked patch) and new `public/vendor/SCROLLCRAFT_PATCHES.md`;
  - `components/home/ScrollStage.tsx`, `components/home/AssemblyHero.tsx`, `components/home/emblem-film.ts`;
  - `components/Ambient.tsx`, `components/LivingField.tsx`, `lib/living-field.ts`;
  - `app/(ccg)/layout.tsx`, `app/(c-suite)/layout.tsx`;
  - `components/c-suite/CSuiteGate.tsx`, `components/c-suite/CSuiteScroll.tsx`;
  - `styles/site.css`, `styles/scrollcraft.css`, `styles/c-suite.css`;
  - new `public/brand/grain.png`.
- **Tests:**
  - new `tests/e2e/motion-probe.ts`, `tests/e2e/motion-stability.spec.ts`, `tests/unit/motion-lint.test.ts` and `tests/unit/scrollcraft-patch.test.ts`;
  - existing `living-photos`, `photo-motion` and `c-suite*` specs must stay green unchanged.
- **Docs:** `web/DESIGN.md`, `C_SUITE_DESIGN.md`.
- **Dependencies:** none added. Playwright's WebKit and Firefox browsers are installed with `npx playwright install webkit firefox`.
- **Build and CI:**
  - the e2e run grows by three engines and two device profiles;
  - `next build` and Playwright still run only on the NTFS copy, since the repo's `G:` drive is exFAT.
- **Not touched:** `lab/`, `office/`, Prisma, auth, the GitHub Pages copy beyond a build check.

## Open questions for the owner

Each has a recommended default. design.md records it, and tasks apply it unless the owner answers otherwise before the checkpoint that needs it.

1. **Ambient ground on touch screens.** Hold the grid and glows still on phones and tablets, as the close-ups already do (recommended)? Or keep them moving in the compositor-only form?
2. **Header blur on touch screens.** Drop `backdrop-filter` on touch, where the bar is at least 88% opaque anyway (recommended)? Or keep it everywhere and accept the cost?
3. **Hero when the 3D model fails.** Keep the film's layout with the still emblem and the final lockup, so there is no jump (recommended)? Or keep today's switch to the still page, which jumps?
4. **Photo light in an engine that repaints it.** If measurement shows `ccg-lights-up` repainting every scroll frame, may the light become a dark veil that lifts (brightness only, losing the desaturation)? Or keep the filter on desktop and show photographs simply lit on touch? Recommended: the veil.
5. **Sequencing.** Land this change before `update-ccg-site-photos-testimonials-programs` tasks 8.4, 9.5 and 10.x, so the owner and Impeccable review a site without glitches (recommended)? Or after?
6. **Vendor patch.** Approve a minimal, documented patch to `public/vendor/scrollcraft.js`, which is otherwise kept untouched (recommended; the leak compounds with every navigation)?
7. **Devices for sign-off.** Which real iPhone, iPad or Mac are available for the final recorded-video pass, besides the owner's Samsung tablet?
