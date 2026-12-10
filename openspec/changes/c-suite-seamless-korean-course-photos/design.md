## Context

See proposal.md for why. This is how the code stands at `main-clean` @ `42414f3`.

- C-Suite photographs are drawn by `Shot` (`src/components/c-suite/media.tsx`) from the ledger (`src/content/photos.ts`). Files are built by hand with `scripts/build-photos.py` from `Assets/`, which git ignores. `Shot` and `c-suite.css` use nothing of CCG's styles or components, and that stays so.
- The section's ground is one flat colour, `--cs-forest` (`#042c22`), behind every slot in the brief except the pillars, which sit on their card's `--cs-forest-2`.
- Entrances today: Home's figures fade and rise (`data-in`, `CSuiteScroll`); Program's open behind two flat panels in the wall's green (`cs-part`), the opening one on arrival and the rest by CSS scroll timeline.
- `G:` is exFAT: vitest, `tsc` and lint run in place. `next build` and Playwright run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`.
- Baseline on 4 Dec 2026: of 49 tests in eight photo, isolation and motion-lint files, 48 pass. The failure is S-1 below.
- A prototype with the real photographs is in `CRIMSUN_POOL/c-suite-seamless-photos-prototype/` (untracked, so its findings are written here). It ran in headless Chromium at 1440 and 390 px, outside the site.

### Photo brief

Captures are in `Assets/Updated Format/C-Suite/`, the new photographs in its `Korean Golf` folder. All seven are in the ledger already, as `s0145` to `s0157`. Boxes are x, y, w × h in the originals (4000 × 1868 or 1868 × 4000). They are starting points, to be tuned by eye. "Lands" is a share of the crop's width and height.

| View | Slot | Replaces | Frame and box | Lands |
|---|---|---|---|---|
| `home-value` | Home, "Why convene this group?", 4:3 (captures `230905`, `231002`) | `s0107` | `s0151`: 250, 0, 2491 × 1868 | 50%, 60%: grass beyond the pond |
| `home-tee` | Home, row, first, 16:10 (`230917`, `231002`) | `s0141` | `s0145`: 0, 2300, 1868 × 1168 | 55%, 72%: grass |
| `home-fairway` | Home, row, second | `s0151` | `s0147`: 0, 1400, 1868 × 1168 | 56%, 75%: grass |
| `home-cup` | Home, row, third | `s0129` | `s0155`: 0, 2832, 1868 × 1168 | 47.5%, 67.5%: the cup |
| `program-opening` | Program, opening, 4:3 (`230934`) | `s0131` | `s0153`: 1400, 0, 2491 × 1868 | 30%, 66%: mown stripe |
| `program-masterclass` | Program, masterclass, 16:10 | `s0115` | `s0151`: 1840, 486, 2160 × 1350 | 70%, 48%: mown fairway |
| `program-course` | Program, On the course | same photograph, same part as today | `s0145`: 0, 1416, 1868 × 1168 | none |
| `program-guests` | Program, The guest experience | same photograph, same part as today | `s0143`: 0, 1770, 1868 × 1168 | none |

Unchanged and drawn whole, as now: the pillars (`s0114`, `s0127`, `s0139`), the listings (`s0109`, `s0105`), the fairway beyond the gate (`s0153`), sign-in (`s0147`).

Why these:
- **Five usable files for nine Korean slots** (six new, three kept), so some frames appear on two pages. None repeats on a page.
- **`s0157` is never published.** It is a Seoul street with protest banners against a named company and its chief executive.
- **`s0149` stays out** (assumption 1): a hole marker that spells the club's name.
- **`s0155`** has the club's name on its flag. The crop takes the lower half: the cup, the pin and its shadow.
- **`home-tee`** takes the bottom of `s0145`. The first draft took the middle, which is nearly the part "On the course" already shows.

### What in the code this runs into

| ID | Where | Fact | If ignored |
|---|---|---|---|
| S-1 | `build-photos.py` `event_files()`, `build_photos()`; `photo-ledger.test.ts` | The seven originals were moved out of `Assets/C-Suite-20261202…/C-Suite/`, the only folder these read. `build_photos()` deletes every published photograph first, then rebuilds what it finds. | The ledger test fails today (78 of 85 files). The next build removes `s0145`, `s0147`, `s0151` and `s0153` from the site. |
| S-2 | `photo-revisions.json` (`54af29c`) | A picture that changes under a published name needs a new name, or browsers and the CDN keep the old one | A crop tuned after a push does not reach returning visitors |
| S-3 | `c-suite.css`: `.cs-value__lead-photo`, `.cs-value__strip figure`, `.cs-pagehead__art`, `.cs-figure`, `.cs-signin__gate::before`, `::after` | These draw the hard edges, some with 10 px of padding | A fade inside a hairline looks like a fault |
| S-4 | `cs-part`, `--edge: 10px` | The opening panels are inset by that padding | A 10 px rim shows while a photograph opens |
| S-5 | `widths_for()` / `publishedWidths()` | Tall frames are published whole at 480 and 960 px | Soft on sharp screens, and about two thirds of the bytes are outside the slot |
| S-6 | `frame-crops.json` | One crop per frame, everywhere | Cannot hold two parts of `s0151` |
| S-7 | `photo-measures.json` | `edges` are measured on the whole frame | Wrong for a slot that shows the middle of a tall frame |
| S-8 | `CSuiteScroll` | Mounted on Home only, and documented as creating no DOM | Program has no trigger for a clocked opening |
| S-9 | `.cs-live [data-in]` | Fades and lifts the same Home figures | Two entrances on one photograph |
| S-10 | Pillar focal regions | `s0114` and `s0127` are recorded as full width, and people stand at both sides | A CCG-length fade erases people |
| S-11 | `.cs-value__strip` at ≤ 960 px | Two small photographs and one wide | At 46vw a soft edge eats most of the picture |
| S-12 | Tests | The ledger test lists the 3 Dec slots; the layout test reads each page's frames from `page`; ledger tests assume every frame publishes whole files | They fail, or get loosened |
| S-13 | `motion-lint.test.ts` | Does not catch `stroke-dashoffset` | A line drawn that way repaints per frame and still passes |

## Goals / Non-Goals

**Goals:**
- The next photo round is an edit to one data file that a test checks.
- The opening moves only flat layers. The photograph itself is never moved, masked anew or redrawn.
- A page whose script never runs shows every photograph.

**Non-Goals:**
- A general reveal library, or the shot on anything outside the six.
- Reusing CCG's `living-field.ts`. That engine alternates photographs; this opens one and is finished.
- Changing the doors, the gate, the pan or the atlas.

## Decisions

### 1. Put the originals back, and make the build refuse
Copy the seven files into the December folder and check that the bytes match. Leave the owner's folder alone. Then `build-photos.py` resolves every source the ledger and view record need **before deleting anything**, and exits with the missing names.
*Rejected:* a second lookup folder. The next tidy-up would break it just as quietly.

### 2. A view is a recorded crop
New `src/content/c-suite-views.json`: view id → frame, box, page, section, description, focal region and, for the six, the landing point. The build script and the site both read it.
- Files are `public/photos/v-<view>-<width>.webp`, at 640, 1280 and the box's own width up to 1920 px, never enlarged, each with the usual provenance file. `photo-revisions.json` gains a `views` section (S-2).
- Edges are measured on the view (S-7).
- WebP quality starts at 82 (the rest of the set uses 74). Compare grass and foliage at 100% before settling. Trial encodes at 1280 px ran from about 80 to 305 KB.
- "On the course" and "The guest experience" become views of exactly the part they show today. Their pictures do not change; their files get sharper and their edges are measured correctly.
- `s0143`, `s0145`, `s0151` and `s0155` get `page: "views"` in the ledger, like today's `"fields"`, and publish no whole files. `s0147` and `s0153` keep their place and also lend a view.
- Markup carries `data-photo` with the frame id, so the per-page tests keep working, and `data-view` with the view id.

*Rejected:* publishing tall frames wider (S-5). *Rejected:* extending `frame-crops.json` (S-6): its rule is "everywhere the frame is shown", which protects the owner's CCG crops.

### 3. The edge: a fade per side, from that side's light
One class in `c-suite.css`: four eased gradients, one per side, combined with `mask-composite: intersect` (and the `-webkit-` form). The component sets four custom properties.
- Starting rule: `14% + min(1, edge / 0.35) × 20%`, so 14% for a dark side and 34% for bright sky. The measured views land between 18% and 34%.
- An eased ramp, not a straight one: a straight one leaves a visible line where it ends.
- A light grade (about `saturate(.92) brightness(.9)`), static, so sky does not glow.
- **Pillars** (S-10): hand-set, at most 5% at the sides and 7% at the top, longer at the bottom into the card's own green. Re-measure their focal regions to the faces and test them.
- **Sign-in:** the slot's shape follows the window, so its fades are hand-set too. Both outlines and the bottom gradient go; nothing is written over the photograph.
- Remove the hairlines, padding and `--edge` inset together (S-3, S-4). The freed 10 px goes to the photograph.

*Rejected:* CCG's `.frame` as it is. In the prototype one length for all sides turned every sky into a blurred box. It was also written for CCG's near-black ground, which is why `rename-gg8…` D9 kept it out. The owner's newer instruction overrides that decision's outcome, and its reason is met by measuring for this ground.
*Rejected:* painting the fade into the files. The grounds differ, and the colour could never change.

### 4. The row is a hole being played
Tee, fairway, cup. The three overlap by about 9% of a figure so their soft sides blend, and the middle one loses its 56 px drop. Earlier figures stack **above** later ones; otherwise a closed figure's green sheet cuts a straight line through its neighbour. At ≤ 960 px: one column, full width, no overlap trick needed (S-11).

### 5. "The shot"
On the bare green a fine gold line rises and falls behind a small ivory ball. Where it lands a gold ring spreads, and the view opens outward from that point with a soft edge, and stays.

| Part | How | Why it is cheap |
|---|---|---|
| Ball | Two nested boxes. The outer crosses at constant speed. The inner rises with `cubic-bezier(1/3, 2/3, 2/3, 1)` and falls with `cubic-bezier(1/3, 0, 2/3, 1/3)`. Those are exact quadratics, so the path is the same parabola as the drawn curve. | Two transforms |
| Line | A still SVG curve, uncovered by the site's two-opposite-slides wipe at the ball's own speed, so its end is always at the ball | Two transforms; no `stroke-dashoffset` (S-13) |
| Closed state | A flat cover in `--cs-forest` over the photograph, dropped at the landing | One flat colour |
| Opening | A sheet of the same green with one soft round hole, centred on the landing point, growing by `scale`. The hole grows; the photograph never changes. | One transform |
| Ring | A circle that scales and fades once | Transform and opacity |

- **Size.** The sheet is 80% of the figure's width and runs from scale 3 to 180. Drawn at full size it was 7.7 times the photograph's area. No moving layer is laid out larger than twice its photograph, and a test holds that.
- **Colour.** The trick works only where the ground is flat `--cs-forest`. A test reads the ground behind each of the six.
- **Look.** No glow on the ball or line. About 0.7 s of flight, then 1.1 s of opening. In the row each flight starts when the last ball lands, so the whole takes about 3.2 s.
- **Landing points** are on grass, and in the cup for the last. These visitors play golf: a ball in the pond reads as a mistake. The first prototype did exactly that.

*Rejected:* a carved screen sliding away; the gate above it already does that. *Rejected:* light spreading from the horizon; any landscape site could use it. *Rejected:* animating a mask or `clip-path`; that per-frame repaint is what `2566cae` removed from CCG.

### 6. When it runs, and how it fails
The overlay is server-rendered inside the six figures, `aria-hidden`, without pointer events, and `display: none` by default. One attribute on the figure holds its state: none → `armed` → `flying` → `done`. `done` hides the overlay again, so no layer or hint remains.

- A small client component, mounted on Home and Program, finds the figures. It **arms only those wholly below the screen when it mounts**. A figure on screen, or already passed, is left alone. A script can therefore never hide what a visitor has seen, and a script that never runs hides nothing.
- An armed figure flies when 35% of it is on screen, its image has decoded, and the doors are not shut. `whenGateOpen` moves out of `CSuiteScroll.tsx` so both use it. A row side by side flies as one group, when its first member is ready; in one column each flies alone.
- If the image fails, or has not decoded within 3 s of being on screen, the figure goes straight to `done`.
- It runs on the clock. The scroll position only starts it, so it cannot stop half-way.
- **Program's opening photograph** is in the first screen, so it needs no script: CSS plays the shot on arrival under `html.cs-live` and `prefers-reduced-motion: no-preference`, held by the existing `animation-play-state: paused` rule while the doors are shut, and ends with the overlay `visibility: hidden`. It replaces that figure's `cs-part` panels and `cs-frame-in`.
- A preference change to reduced motion, or printing, shows every photograph at once.
- A page restored from the back-forward cache keeps its state. Navigating to the page again is a new page view and may play again.
- The six lose `data-in` and their `cs-part` panels (S-9). The two kept figures keep today's parting, so the shot means "a new view".

*Rejected:* hiding the photographs in the stylesheet and letting the script reveal them. A failed script would leave green holes. *Rejected:* a CSS scroll timeline. It stops half-way when the reader does, and Firefox support differs.

### 7. The ledger
All 89 frames stay accounted for.

| Change | Frames |
|---|---|
| Views only | `s0143`, `s0145`, `s0151`, `s0155` |
| Whole, and lends a view | `s0147`, `s0153` |
| Newly held back: "Replaced by the owner on 4 Dec 2026 with the Korean courses" | `s0107`, `s0115`, `s0129`, `s0131`, `s0141` |
| No longer held back | `s0155` |
| Still held back | `s0149`; `s0157`, its reason rewritten to say what its banners show, so nobody places it later |

Tests: the slot list is rewritten to this brief; no frame appears twice on a page, counting views and whole frames together; every landing point lies inside its view; no published file's source is `s0157`.

### 8. Critique, animate, polish
The owner asked for all three. Order: critique on today's pages to set a baseline, then build, then critique the result, fix P0 and P1, and polish, because `animate` hands over to `polish`. The motion thesis for `animate` is decision 5. The critique needs two isolated sub-agents and `animate` its motion reviewer; the owner's request covers them. A degraded run does not count.

### 9. Delete what is orphaned
The whole files of the eight frames that no longer publish them, the hairline, padding, offset and `object-position` rules of the changed slots, and any keyframe left without a use. `cs-part` stays: the kept figures and the membership page use it.

### 10. The course photographs are backdrops (owner, 5 Dec 2026)
The owner asked that the course photographs stop being frames beside the words and take a whole section's backdrop, so that the shot opens the picture behind the text, keeping the seamless edge.

- **Shape.** The figure is absolute behind the section's content and runs the full width of the screen (`inset-inline: calc(50% - 50vw)`). It is a size container. Its frame keeps the view's own shape, so landing points stay exact. It covers the section with `width: max(100cqw, cap × ratio)`, and is placed with `clamp()` so the landing point stays in view. On a screen 960 px wide or less, the cap is 80 svh, so a long phone section shows the photograph behind its top part and not blown up behind all of it.
- **Edge and words.** The photograph keeps its own mask. A still veil of the wall's flat green, drawn above it and never animated, fades the section's four edges and shades the words' side to AA. Nothing that moves is under a mask (DESIGN, "count the compositor's work").
- **Start.** A backdrop plays when its landing point is in the middle 70% of the screen, watched through a 1 px mark at the landing point. A section can be taller than 35% of the screen allows.
- **The row** runs edge to edge (`margin-inline: calc(50% - 50vw)`), as three photographs blending into one stretch of course, with captions beneath.
- **"On the course" and "The guest experience"** become backdrops without a shot: neither has grass to land on, and their photographs are the owner's. They lose the parting panels.
- *Rejected:* `object-fit: cover`. It moves the picture under the landing point, so the ball would land on the wrong spot. *Rejected:* a mask on the whole backdrop. It sits over the moving sheet and costs a whole extra compositing pass for every frame of the shot.

## Risks / Trade-offs

- **[The prototype ran only in Chromium, outside the site]** → every scenario runs in the Playwright projects the motion tests use (Chromium, WebKit, Firefox, phone, tablet). The owner's Samsung tablet is its own task.
- **[A layer scaled up to 180 may be re-rasterised at a huge size by some engine]** → measure layer size and paints in all three engines before building the rest (task 4.1). Fallback: the same cover fading out with a small scale, keeping the ball and line.
- **[`mask-composite` differs between engines]** → both forms are written, as CCG's frames do today. A browser with neither shows a plain rectangular photograph.
- **[A visitor scrolls past faster than the shot]** → nothing is lost: it finishes off screen and the photograph is there on return.
- **[Two shots on Home within one section]** → they never overlap in time for most readers, and the critique judges whether the second is one too many. If so, the row keeps it and the large photograph opens plainly.
- **[Frames repeat across pages]** → a limit of the supplied set. Crops differ and no page repeats one. Allowing `s0149` would remove one repeat.
- **[`home-cup` is mostly grass]** → it is the end of the story and the one landing that matters. If it looks empty at rest, tighten its crop.
- **[Heavier files]** → byte budgets at DPR 1 (1.2 MB at 390 px, 3.5 MB at 1440 px) are tested. If quality 82 breaks them, go down to 78 before dropping a width.

## Migration Plan

1. Five checkpoints, one commit each on `main-clean`. Nothing is pushed until the owner has seen the screenshots (assumption 4).
2. Deploying is the push: no schema, environment or dependency change. Smoke test `/c-suite`, `/c-suite/program`, `/c-suite/membership` and `/c-suite/sign-in` on the live site.
3. Rollback: revert the checkpoint commits. The published files are in git, so they come back with the code. The copied originals do no harm.

**Wording edit (10 Dec 2026, from `c-suite-golf-passage`).** The page-transition doors were replaced by a golf passage, so this change's pending requirement text says "passage" where it said "doors". Behaviour is unchanged.
