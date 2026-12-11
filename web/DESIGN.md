# Design

> Recorded from the built world (October 2026), not written ahead of it. Product truth is in `PRODUCT.md`. The home scroll's brief is in `../scrollcraft/builds/ccg-home/BRIEF.md`.

## World

The logo deck's emblem on black. Two blue C-strokes and a pale center, opening to the right. The one decorative device is the emblem's construction drawing (`src/components/ConstructionField.tsx`): hairline circles at the mark's exact radii, the 45 degree cuts, a dial, and the outer C traced in blue. It sits behind the hero emblem (turning slowly as the sequence plays), cropped into the top right of every public inner page with a faint blue light, behind the vision on the paper field, and behind the close. A film grain covers the whole site. Nothing on the site is decoration that the mark does not already contain: rings become hairline rules and list dots, the 45 degree radial cut at the C's opening becomes the one corner cut on the primary control and the angle of the lock's leader lines.

- **Persuade (public pages):** black ground, off-white type, the blues as the only color.
- **Operate (`/login`, `/account`, `/admin`):** quiet off-white field, black type, the deep blue only where something acts. The header stays black.

## Color

| Token | Value | Role |
|---|---|---|
| `--ccg-black` | `#030507` | the ground (not pure black) |
| `--ccg-blue` | `#1088f8` | outer C; primary action; focus ring; selection |
| `--ccg-blue-inner` | `#3e9ff8` | inner C, between the two blues |
| `--ccg-pale` | `#70b8f8` | center disc and wedge; quiet emphasis, list dots, the Group line |
| `--ccg-blue-deep` | `#0a5fbf` | the same hue, darker: links and focus on the paper field |
| `--sc-ink` | `#eef2f6` | type on black |
| `--sc-ink-soft` | `#9aaabd` | secondary type on black (blue-tinted, never gray) |
| `--ccg-paper` | `#f1f3f5` | Operate field, and the vision/welcome scene on home |
| `--ccg-paper-ink` / `--ccg-paper-soft` | `#080b10` / `#475263` | type on paper |

No second hue, except inside the two partner logo buttons and the photographs. Errors use a muted red on the Operate field only.

## Type

One family, **Archivo** (variable, self-hosted at `/fonts/archivo-var.woff2`). Display 760 to 800 weight with tracking from -0.02em to -0.05em as size grows; text 380 to 450 weight. Section labels are set as quiet 16px headings in `--sc-ink-soft`, never as eyebrows above a heading.

## Layout and components

- `scrollcraft.css` (vendored engine floor, do not edit) provides tokens, spacing (4px base), and devices. `src/styles/site.css` themes it and draws the site.
- Content sits in `.ccg-wrap` (max 82rem, fluid gutter). Lists of things (pressures, programs, team, statements, spec sheets) are hairline-ruled rows, never cards.
- Radius is 2px everywhere. One button family (`.btn`, `src/components/Arrow.tsx`): a rectangle in Archivo 700 with a hairline arrow drawn at the emblem's 45 degree angle; on hover a pale-blue fill wipes in from the left and the arrow steps forward. Primary is solid `#1088f8`. Text links (`.text-link`) carry the same arrow. Sign in on `/login` uses the same shape in black.
- Header: sticky black bar. Top left is the deck's lockup, the flat emblem with "CK / Coaching / Group" stacked in Archivo 800, always visible; a short blue rule runs under it. The eight links sit at right; the current page is marked with a small pale disc (the emblem's center); Sign in is set apart by a hairline and an outlined box. Below 1120px the links move into a native `<details>` menu (outlined "Menu" button, full-height panel) so navigation works without JavaScript.
- Hero pause control: a ring that fills in blue as the assembly plays, with the pause or play glyph inside; the label hides on phones and the control moves to the top right there.

## The mark

`src/components/LogoMark.tsx` owns every logo asset:

- `public/brand/ccg-mark.svg`: the flat emblem, geometry measured from `image2.png` (outer ring r 72.57 to 100, inner ring 32.35 to 59.94, disc 18.32, cuts at plus and minus 45 degrees). Header and favicon.
- `public/brand/ccg-mark-centred.svg`: the same mark on a square, ring-centred box; the hero poster and the still hero.
- `public/brand/ccg-emblem.glb`: the Meshy emblem, split into `outer`, `inner`, `disc`, `wedge`; meshopt-compressed, with the base color, normal, and packed roughness/metallic maps (WebP). Materials are rebuilt at runtime in the brand blues; the base map only modulates them (plus or minus 18%). Metalness 0.08, roughness about 0.55.
- `public/brand/ccg-people.png`: the deck's people icon, used once, after the Group line.

No second CCG logo in the footer, on buttons, or as a pattern. The two partners' wordmarks (C-Suite Business Coaching & Golf, K-nity) appear only on their own logo buttons, after the three programs.

## Scenes added 18 Oct (owner: more elements, less empty ground)

- Home, after the welcome note: **Why a CEO needs a coach**. The seven forces from the deck sit in orbit around a pale "CEO" disc over a slowly turning construction drawing (`scenes/PressureOrbit.tsx`, a real `<ol>`), with the two cited figures, always at their real value, and a fill bar under each (`scenes/StatFigures.tsx`). A pointer-follow light (scrollcraft `data-sc-spotlight`) sits on this scene and the programs.
- Home, after the programs: the three **benefits** in hairline columns topped by the three blues, then the values line ("We lead with Respect and Integrity.") running as a slow blue band; then the **team strip**.
- Every public inner page ends on the same **Get in touch** band with both offices (`scenes/EnquireBand.tsx`). `/locations` draws the route between the two offices (`scenes/OfficeRoute.tsx`, not a map). `/coach` lists the benefits. `/why` uses the orbit and the figures.
- Entrances: inner page titles rise and the construction drawing traces itself on load; list rows, figures, benefits and team cells settle in as they scroll into view (CSS scroll-driven animation where supported). All of it stops under reduced motion.

## The living ground and the bar (18 Oct)

- Behind every dark page (`src/components/Ambient.tsx`): a faint 72px drafting grid that drifts and fades toward the bottom, two slow-moving blue lights, and a third light that follows the pointer (fine pointers only). On touch screens the grid and the two lights hold still.
- The top bar is translucent black with a background blur, deepens and drops a soft shadow once the page scrolls, and the logo tightens slightly. Its lower edge carries a reading-progress line in the three blues (CSS scroll timeline) and a small light that runs along it every nine seconds. A pointer light follows the cursor inside the bar.
- Nav: a pale bar slides under whichever link is hovered or focused and rests on the current page. Sign in fills with blue from the left on hover. The logo turns through its 45 degree opening on hover and the three words step out in the three blues.
- Hero: rings ripple outward from the emblem's center while the assembly plays.
- Reduced motion stops all of it.

## Gradients (18 Oct, owner request)

All inside the mark's range (black, #0a5fbf, #1088f8, #3e9ff8, #70b8f8). Dark scenes fall into deep navy (#04101f to #0a2a52) and back; section rules glow blue in the middle and fade at both ends; the paper field has a cool light from the upper left; a deep blue well sits behind the hero emblem. The primary button, the values band, the benefit rules, the figure bars, the progress line and the pause ring run blue to pale; the CEO disc is a lit sphere. Gradient text is limited to display sizes: the cited figures, the coach's name, the values line on /philosophy, and "Song" at the lock.

## Motion

- Authored moments on the site: the assembly, one photographic light moment, the living photograph fields (below), and the lock, the passage between pages. The assembly (`src/components/home/AssemblyHero.tsx`, `emblem-film.ts`) plays by itself in one viewport, about 26 seconds, once the hero is on screen, and rests on its last picture (the Group line and the people icon). It pauses off screen. A Pause / Play / Replay control sits bottom right. Captions use the same cue contract as the scrollcraft engine, driven by the clock.
- After the lock the page is quiet: a kinetic vision line, a staggered welcome note, program titles wiped in (the title only: a half-wiped summary or photograph reads as a fault).
- **The lock** (`src/components/CcgPassage.tsx`, "the passage" at the end of `site.css`; since 11 Dec 2026, owner's request for a logo animation that feels "high end, executive, and international"). Following a link between public CCG pages (Home, the nav's pages and those under them, Privacy; never sign-in, accounts, staff, the lab or the C-Suite), the page closes onto the mark's pale centre: a sheet of the ground with a round hole, 160vmax across, shrinks by `scale` until the hole is the pale disc. The mark then stands over it, complete at once: the flat mark's filled parts over its faint construction drawing, the two Cs turned apart (outer −45°, inner +45°), and below it the next page's name in Archivo 760 with the short blue rule of the header's lockup. Opening, the name lifts, the two Cs turn to rest together and lock (260 ms, expo-out), and one pale hairline marks it. The next page then opens from under the disc while the mark grows to 1.8 and fades by 45%, as if the view went through the logo's centre. The page's own entrance is released at the lock (`data-pass-clear`), and its photograph fields start as the uncovering ends (`data-pass-ending`, `lib/ccg-pass.ts`). Phases are `html[data-pass]`: idle, closing (360 ms), shut, opening (760 ms), with clear and end from `animationend`. Reduced motion is a 160 ms fade almost to the ground that lifts over 220 ms once the page's resting photographs have decoded, so the page changes unseen. Measured: 8 paints and at most 3 compositor passes per passage.
- **Photographs move by light, never by position.** The picture stays still and its lamps come up. One such moment exists, tied to the scroll and finished before the photograph is wholly on screen, so nobody stops on a half-lit frame:
  *The room lights up* (`.house-lights`): Home's seminar room, before "Who does a CEO ask for help? A coach."
  No carousel. `tests/e2e/photo-motion.spec.ts` counts the light moments.
- **What a field does follows from how many photographs it has** (owner, 4 Dec 2026). The photographs of each section are the owner's brief, `src/content/photo-brief.json`, and nothing else switches the behaviour.
  - *One:* its close-up opens once through the mark and the photograph stays as the section's background. It never goes back, whatever the visitor does. With reduced motion or no JavaScript it is the background from the first paint. The resting picture is `.living__rest`, drawn by the server and laid out by CSS; the opening hands over to it at the same place, size, file and veil, and then nothing of the field runs. No Pause.
  - *Two:* they take turns, so they alternate. *Three or more:* turns in a shuffled order. Both as described below, with Pause.
  - *None:* type on the ground (`PageHead` without a field).
  - **The fewer, the larger.** One close-up takes most of the free side; two fill it between them; the places are in `closeups.ts`.
  - On a wide screen a photograph that is tall, or under 1600px wide, opens only over the side away from the words (`data-reach="side"`), fading into the ground. On one column a single photograph, and every page opening, stays above or below the words. A face is never left behind them.
  - Veils are set for words that stand over a photograph for good (`tests/unit/framing-contrast.test.ts`).
- **Living photograph fields** (`LivingPhotos.tsx`, `src/lib/living-field.ts`, close-ups in `src/content/closeups.ts`): people from the events, at the soft-edged shape, set around a section's words. Formal, not playful: each rises about 26px and fades in over 1.2s, 140ms after the one before, then, with a mouse, drifts a few pixels over many seconds (CSS; on touch screens they rest between turns, which a tablet needs), with up to 22px of depth as the page scrolls. No tumbling, spinning, bouncing or collisions. One that was cut from a wide frame swells over 1.1s into that whole photograph behind the section, under a navy veil, on hover (after 200ms), on a tap, or in turn in the section across the middle of the screen (the first 0.5s after the field starts, without waiting for every close-up to arrive, then each holding 2.4s), then settles back in 0.6s. It opens as the mark, in two beats over 1.1s. First the pop: a disc the close-up's size grows to up to 1.8 times it, zooming into exactly the faces the close-up showed, while the emblem's two Cs (outer `#1088f8` 3px, inner `#3e9ff8` 2px, a quarter left open) fade in round it and turn through the logo's 45 degree opening to face right. The mark stays on the close-up; where room is short the pop is smaller, so the Cs keep 32px from the edge of what can be seen (the section, the window, below the site header) and clear of the section's words. A close-up right at an edge may have its Cs cut by the section's edge, as the photograph itself is. Then the bloom: the whole photograph, laid exactly as the disc shows it, fades in beneath it and grows to fill the section while the disc and the Cs fade. Built so a phone or tablet that falls behind never flickers or stutters: every moving part is only moved, scaled or faded (the disc's round clip and the Cs are drawn once, no clip-path, no per-frame repaint); the photograph sits on one plate, its only GPU layer, never more than twice the section's area (where the close-up's own crop would need more, as in a tall phone section, the disc opens on the section's own view of the photograph instead); the frame loop sleeps whenever nothing is moving and a timer wakes it for the next turn; hidden close-ups are not restyled; and on release the veil lifts with the photograph, never before it, so no bright frame flashes behind the words. `tests/e2e/living-photos.spec.ts` holds the layer budget. The navy veil waits 0.38s, so the disc reads in full colour before it settles. A device that has started missing frames gets the plain swell. While a photograph is the backdrop every other one fades out of its way (0.3s), and all return for 0.8s before the next takes its turn: a new photograph about every 3.2s, on an even beat. The order is shuffled in each section: every photograph it can open comes round once, in a fresh order each round, never the same one twice running (`createTurns`, tested in `tests/unit/living-turns.test.ts`). After a scroll the field waits 0.6s before the next turn. "Pause photos" stops every field on the page. On "The forces on a CEO" they stand either side of the ring, or in a band above and below it, never inside it. Home's "The job of a CEO" has none.
- **Logo buttons** (`PartnerTiles.tsx`): the same light, as a band at the emblem's 45 degrees, crosses the wordmark once, on the clock, when the whole button is first on screen, and again on hover or keyboard focus (800ms). Scroll only triggers it, so it never stops half-way. The logo is its mask, so only the letters catch it. The arrow steps along its own direction, and the face gives 1.5% when pressed. The link itself never moves under the pointer.
- Hover transitions 160ms to 300ms ease-out on `transform`, `opacity`, `clip-path` and colour. The light uses `filter` and `background-position`.
- Reduced motion or no JavaScript: every photograph is simply lit, and every close-up stands in its place. A browser without scroll-driven animation also shows them lit. With reduced motion the light never crosses a logo, and the button still answers with its border; without JavaScript it answers hover and focus only.
- `prefers-reduced-motion`, no JavaScript, or no WebGL: `html[data-motion]` is not `on`, and the hero renders as the still emblem, the wordmark, and the deck's sentences.
- If the 3D model fails or has not come after 8s, the hero keeps the film's layout and shows the still emblem with the last lines. If the browser takes the graphics context away, the still emblem is back on the next frame.

### How motion is drawn (the CCG site and the C-Suite section)

Stutter and flashes came from effects that made the browser redraw or lay out the page on every frame, which a desktop hides and a tablet does not. These rules keep them out:

- **Animate only `transform` (with `translate`, `scale`, `rotate`) and `opacity`.** Never `clip-path`, `filter`, `background-position`, a mask, or a size or position property. A value that changes every frame (the C-Suite's scroll progress `--p`, the hero's `--field-*`) never feeds a layout property. `tests/unit/motion-lint.test.ts` fails the build otherwise. Its allow-list names each exception and why: small hover effects, and the photo light, which was measured.
- **A wipe is two opposite slides.** A clipping frame moves in and its contents move the other way by the same amount, so the contents stand still and only the edge moves (`.cs-wipe`, the C-Suite phone menu). A flat panel may instead be narrowed by scale (the C-Suite photographs that open from their centre).
- **Darkening is a shade that fades**, not `brightness()` (the C-Suite passage's reduced-motion dim).
- **Nothing shown is hidden again by a script.** What the server drew on screen is the first frame.
- **One picture replaces another on top of it**, fully lit beneath until the new one is fully in. Never cross-fade both.
- **Every loop and listener ends with its page.** `public/vendor/scrollcraft.js` carries a small patch for this; see `SCROLLCRAFT_PATCHES.md` beside it.
- **Continuous motion is for a mouse with no touchscreen** (`src/lib/pointer.ts`). Any device with a touchscreen, a tablet with a keyboard cover and touchpad included, gets the still ground drawn flat, an unblurred bar without its running light, no pointer light, still close-ups and a still orbit. Gating on "the main pointer is fine" alone gave the owner's tablet the desktop's workload (motion-stability, D-26).
- **Count the compositor's work, not only the main thread's.** A layer that is still costs nothing to paint but is drawn again every frame something else moves; a blur, a mask or a fade over a moving layer is a whole extra pass. `compositorDuring()` in `tests/e2e/motion-probe.ts` measures it.
- `tests/e2e/motion-stability.spec.ts` and `tablet-calm.spec.ts` check these in Chromium, WebKit and Firefox, and on phone and tablet profiles.

## Photography (Dec 2026)

- Real event photographs and five portraits, on the dark ground, plus Home's one vision photograph: CK Song speaking (owner, 7 Dec 2026). Its close-up sits on the white field with a short 5% edge, because a long soft edge turns to grey fog on white. On a wide screen it opens once behind the whole section and stays; on a phone it keeps to the band below the line. The Vision section of `/philosophy` and the welcome note stay type.
- A frame dissolves into the ground on all four sides (`.frame`): no box, border, shadow, radius, card, grid or carousel. Fade length and darkening come from the photo's measured light (`src/lib/framing.ts`), over one grade: `saturate(0.92) contrast(1.04)`.
- The owner's brief (`src/content/photo-brief.json`, 4 Dec 2026, amended 7 Dec) says which photographs a section has and what was taken away. A supplied copy is matched to the original we hold and built from that; an owner's crop (`src/content/frame-crops.json`) applies everywhere the frame is shown. When a published picture changes, raise its number in `src/content/photo-revisions.json`, which renames its files; otherwise browsers keep showing the old one.
- The "Get in touch" panel shows one photograph, the same on every page (`CLOSING_FRAME`). `/contact`, the one page without the panel, opens on that same photograph instead (owner, 7 Dec 2026); as its only photograph it opens once and stays.
- `/why`, `/team`, `/coach`, `/locations` and `/contact` show no event photograph outside their living fields and the closing panel.
- One photograph per moment; near-duplicates are held back in `src/content/photos-held-back.json`.
- **International, not local** (owner, 10–11 Dec 2026). CCG's own pages show no Korean shop sign, Korean-text screen or Korean finger-heart gesture. The Contact and closing-panel photograph (`c0025`) and the Values photograph (`s0102`) are owner's crops clear of their signs, and Philosophy's second opening photograph is the banquet (`s0118`) in place of a night street (`c0078`, held back). A description names a city only where the picture shows it as fact: the Locations page's Seoul plaza.
- Portraits are cropped 4:5 to matching heads with eyes near one line (`src/content/portrait-crops.json`). A new portrait follows the same crop, and a dark or plain background suits the ground best.
- Type over a photograph sits on the navy scrim and meets WCAG AA.
- `src/content/photos.ts` says where each photograph goes. Files are built by hand with `scripts/build-photos.py`.
- Golf and clubhouse photographs belong to the C-Suite section (tagged `topic: "golf"`) and never appear on a CCG page; `/programs` shows no photograph below the partner tiles.

### C-Suite photographs (Dec 2026)

- **The edge is not CCG's recipe.** A C-Suite photograph that has no frame dissolves into the forest wall through four eased gradient masks, combined with `mask-composite: intersect` (`.cs-dissolve`). Each side fades as far as its own light needs: `fadeFor(luma) = 14 + min(1, luma / 0.35) × 20` per cent, from the side's measured brightness (`photo-measures.json`). A bright sky gets a long fade and dark trees a short one, so there is no blurred box. No grade, no `filter`. The pillar photographs keep short fades inside their cards, and the sign-in photograph has no outlines.
- **Framed on purpose:** the membership listings, the course-map cards and the gate. A test holds both lists (`course-shots.spec.ts`).
- **Views.** The eight places on Home's value section and on Program show recorded crops of six golf frames (`src/content/c-suite-views.json`, built by `build-photos.py` as `v-<view>-<width>.webp`). A frame may stand in more than one C-Suite place as its own crop, never twice on one page, and the crops name no venue.
- **Backdrops.** Each Korean course photograph is the backdrop of its section, behind the words and the full width of the screen: Home's "Why convene this group?", and Program's opening, masterclass, "On the course" and "The guest experience". It is not a frame beside the text. The frame keeps the view's shape and covers the section, placed so the landing point stays in view; on a phone it covers at most 80% of the screen's height. A still veil in the wall's flat green fades the section's edges and shades the words' side, so text meets AA; it is 76% even on one column. Home's row of three runs edge to edge. "On the course" and "The guest experience" are backdrops with no shot (`View` `backdrop`, design decision 10).
- **The shot.** Each view with a landing point opens once from a golf shot: an ivory ball flies a fine gold line onto the grass, a ring spreads, and a forest sheet with a soft round hole grows by `scale` from that point, so the picture is uncovered and stays. The photograph itself is never moved or repainted. In Home's row, each ball is struck as the last one lands, and the last drops into the cup. Its end scale comes from each view's farthest visible corner (`openTo`), and `cubic-bezier(0, 0.3, 0.7, 0.5)` uncovers the picture evenly. Only figures wholly below the screen are armed (`lib/course-shots.ts`); a backdrop plays when its landing point is in the middle 70% of the screen. Program's first photograph plays on arrival in CSS and waits for the passage (`ARRIVAL_WAIT`). Under reduced motion, without scripts, or for printing, every photograph is simply there.
- **The passage** (`components/c-suite/CSuiteGate.tsx`, "the gate" in `c-suite.css`; since 10 Dec 2026, in place of carved doors the owner's side found too like a wedding invitation). Moving between C-Suite pages, or arriving from CCG's C-Suite button, the page closes in on a golf cup: a forest sheet with a round hole shrinks by `scale` onto the cup's ellipse. A putting green then waits, complete at once, with faint mown stripes, the green's contours and break drawn in gold hairline, the cup, a ball, the pin, and a putter held at the top of its backstroke behind the ball. The flag names the page being opened, from the section's nav. The next page opens out of the cup: the pin is drawn, the putter swings through and strikes the ball, which slows evenly into the cup and drops, a gold ring spreads at cup size, and the hole widens over the new page. The sheet's edge is a dark feather and carries no gold, because it is magnified up to a hundred times. The new page's entrance is released when the green has actually lifted, and the passage ends when the hole has finished, both from `animationend`. Reduced motion is a short dim that lifts. The phases are `html[data-gate]`: idle, closing (320 ms), shut, opening (720 ms; the entrance is released at 260 ms). The putter turns about the top of its shaft, and its swing is sized with the width so the ball always leaves faster than the head.
