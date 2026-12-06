## Why

On 6 December 2026 the owner sent a phone screenshot of ajarin.org's C-Suite home page (`Assets/Updated Format/WhatsApp Image 2026-12-06 at 11.48.49.jpeg`). It shows the "01 Learn" card with its group photograph (frame `s0114`: staff and players posed in a clubhouse, a mural behind them). The owner asked for that photograph to be replaced with a fairway photograph they supplied the same day (`Assets/Updated Format/WhatsApp Image 2026-12-06 at 11.55.07.jpeg`). It shows a striped fairway and a long bunker below a terraced garden with two thatched gazebos, under a blue sky.

## What Changes

- The Learn card on `/c-suite` shows the owner's fairway photograph of 6 December 2026 in place of `s0114`. The card's words, the Connect (`s0127`) and Play (`s0139`) cards, and the sideways pan stay as they are.
- The new photograph joins the photo ledger as a new frame, `n0005`, with its own description, recorded focal region and provenance ("owner-supplied 2026-12-06"). It is built at 640 and 1280 px by the photo pipeline, from the 1280 × 960 file the owner sent. It is never shown wider than that.
- `s0114` leaves the site: it no longer has a place on any page, so it is held back in the ledger, with the owner's replacement given as the reason. Its published files are removed.
- The C-Suite photographs requirement allows this one owner-supplied photograph alongside frames from the C-Suite event set. Before this change, only the event set and the credited Jakarta course guide photographs were allowed.
- The tests that list the pillar photographs (`photo-ledger.test.ts`, the dissolve check in `course-shots.spec.ts`) name `n0005` for Learn instead of `s0114`.

Not changing: the screenshot file (`11.48.49`) is only the owner's pointer to the slot and is never published. The note "Course photographs: Korea. Venue to be confirmed." stays where it is and does not describe the Learn card. No other C-Suite or CCG photograph moves.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `c-suite-site`: the requirement "C-Suite photographs are real event photographs" allows the owner's fairway photograph of 6 December 2026 on the Learn card. Its 4 December scenario no longer promises that Learn keeps the same photograph.

## Impact

- `web/src/content/photos.ts`: a new `dec6` set and the `n0005` frame (`/c-suite`, `pillar:learn`); `s0114` drops out of `EVENT_FRAMES`.
- `web/src/content/photos-held-back.json`: `C-Suite/IMG-20261202-WA0114.jpg` with its reason.
- `web/src/app/(c-suite)/c-suite/page.tsx`: `PILLAR_PHOTOS.Learn` becomes `n0005`.
- `web/src/styles/c-suite.css`: longer fades for the Learn photograph only, so its bright sky dissolves into the card (design, decision 6).
- `web/scripts/build-photos.py`: knows the 6 December file and its consent date; it writes `web/public/photos/n0005-{640,1280}.webp` and their sidecars, removes `s0114-*`, and updates `photo-measures.json`.
- Tests: `web/tests/unit/photo-ledger.test.ts`, `web/tests/unit/photo-sidecars.test.ts` (the new frame's consent), `web/tests/e2e/course-shots.spec.ts`.
- Cross-change: the requirement this modifies is still only in the open changes `rename-gg8-to-c-suite-coaching-golf` and `c-suite-seamless-korean-course-photos`. This change must be archived after them.
- Deploy: the usual push to `main-clean`, then a live check of `/c-suite` on ajarin.org.
