## Why

Two GG8 TC layouts cut off content on real devices (screenshots in `GG8/Issues/`, 1 Dec 2026):

- **Phone, `/gg8/membership`:** the event poster at the top of the membership card is cropped. Its crest is cut off at the top and its lake scene at the bottom. Below 960px the photo box is forced to 4:3 landscape, but the poster is portrait (1070 × 1470, ratio 0.728). `object-fit: cover` therefore hides about 45% of its height. The home page's offer act uses the same `.gg8-listing` card and has the same problem.
- **Landscape tablet, `/gg8` "The Club":** the bottom of every Learn / Connect / Play card is cut off (the short line and part of the text), and so is the club intro. The pinned horizontal pan is `100svh` tall with `overflow: hidden`. Its track is a flex item with the default `min-height: auto`, so the intro column (about 510px of text) makes the track taller than the space below the header. The stage then clips the bottom. This happens at any width above 960px when the visible height is below about 790px. That includes landscape tablets (about 1440 × 727 on the reported device) and common 1366 × 768 / 1280 × 720 laptops.

## What Changes

- **Poster on narrow screens (≤960px):** the listing photo takes the poster's own aspect ratio, so the crest, title, tagline and landscape are all visible. On phones it fills the card width. On portrait tablets it is centred and capped at about 440px wide, so it does not grow to over 1,000px tall. The fix covers both `/gg8/membership` and the `/gg8` offer act, which share the card.
- **Club pan on short wide screens:** the pan's track is held to its stage, so the cards fit the height left below the header and only their pictures shrink. The cards' text is never pushed out.
- **Compact pan below about 860px of height:** spacing and type in the club head, intro and cards tighten, so the pinned pan still fits on landscape tablets and small laptops.
- **No pan below about 620px of height:** the club act stops pinning and shows its plain wrapped layout. This is the same layout already shown without JavaScript or with reduced motion.
- **Header on narrow desktops (added 1 Dec 2026, found while testing):** the GG8 header is one row that cannot shrink. Signed out, it pushed every GG8 page 70px wider than the screen at 961px and 9px at 1024px. Signed in, the sentence "Signed in with your CCG account as {name}." pushed pages wider than the screen up to ~1310px, so members on a 1280px laptop could scroll sideways. Between 961px and 1360px the header now sits tighter. The signed-in sentence wraps when it has to at any desktop width. Signed in at 1100px or narrower, the brand shows its emblem without the wordmark.
- **No change** at phone widths, in the hero, city or other acts, on the desktop poster column, or in any copy.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
- `gg8-site`: adds two presentation requirements. The membership card's poster is shown whole on narrow screens. The home club act's content is never clipped at any viewport height.

## Impact

- `web/src/styles/gg8.css`: the `.gg8-listing__photo` rules in the `max-width: 960px` block; the `.gg8-track` base rule; new `min-width: 961px` + `max-height` blocks for the club act; new `min-width: 961px` header blocks (after `.gg8-btn-line`).
- No change to markup, `Gg8Scroll.tsx` or content modules. The driver already measures travel from width only, and the unpinned layout sets `transform: none`.
- `web/tests/e2e/gg8-layout.spec.ts` (new, no database): the poster box ratio, club cards staying inside the stage, and the header fitting 961–1920px. `web/tests/e2e/gg8-lintel.ts`: the shared header-overflow helper. `web/tests/e2e/gg8.spec.ts`: the signed-in header fits at 961, 1024 and 1280px.
- No API, data or dependency changes.
