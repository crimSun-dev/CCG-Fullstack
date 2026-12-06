## Context

- The three club cards on `/c-suite` take their photographs from `PILLAR_PHOTOS` in `web/src/app/(c-suite)/c-suite/page.tsx:27` (`Learn: "s0114"`). Each is rendered by `<Shot>` with the `cs-dissolve` class, inside `.cs-pillar__img`.
- Every published photograph is a row in `EVENT_FRAMES` (`web/src/content/photos.ts`). Frames come from three sets: `ccg` and `csuite` (the 2 December downloads) and `dec4`. The `dec4` frames (`n0001`–`n0004`) are new files named by `photo-brief.json`, whose folders all sit under `Assets/Updated Format/CCG`. A supplied file with no place must be listed in `photos-held-back.json` with a reason; `photo-ledger.test.ts` enforces this.
- `web/scripts/build-photos.py` is run by hand, never in `pnpm build`. It builds the derivatives (`public/photos/<id>-<w>.webp` plus a provenance sidecar `.webp.json`) and writes `photo-measures.json`. It removes files of frames that are no longer published. Its widths rule matches `publishedWidths()` in `photos.ts`.
- The new file is `Assets/Updated Format/WhatsApp Image 2026-12-06 at 11.55.07.jpeg`: 1280 × 960, no EXIF orientation, no visible signage or logo. It sits loose in `Updated Format`, not in the CCG brief folders. `Assets/` is not in git.
- The card's image box is 4:3 at 960 px wide or less and when the screen is too short to pin (`c-suite.css`, the `aspect-ratio: 4 / 3` rules). On a pinned desktop track the box is about 560 px wide and takes whatever height the card leaves after its words. The fade is set per card (`--fade-t 7%`, `--fade-r/l 4%`, `--fade-b 20%`).

## Goals / Non-Goals

**Goals:**
- Add the new photograph through the existing ledger and pipeline, so the provenance, measures, dissolve and focal checks all cover it.
- Keep every other photograph's files byte-identical. No other frame is rebuilt or renamed.

**Non-Goals:**
- Reworking the photo brief to cover C-Suite folders, or moving or renaming anything under `Assets/`.
- Changing the card layout, the pan, or the fades of Connect and Play. The landscape fits the 4:3 box. (Learn's own fades did change: decision 6.)
- Publishing or archiving the screenshot `11.48.49.jpeg`.

## Decisions

1. **A new frame `n0005` in a new set `dec6`, not a revision of `s0114`.** `photo-revisions.json` exists for a frame whose picture changed under the same id, but `s0114` is a specific 2 December event file and keeps that meaning in the ledger. A new id keeps the provenance honest ("owner-supplied 2026-12-06" rather than the 2 December consent). It also lets the "accounts for every supplied file" test go on comparing only the December downloads: that test excludes every set other than `ccg` and `csuite`, so it needs no special case for `dec4` or `dec6`. The `n` prefix follows the earlier new files.
   - *Alternative:* add a `C-Suite` folder to `photo-brief.json`. Rejected: the brief's folders are fixed under `Updated Format/CCG`, and those folders drive living fields that do not apply here.

2. **The source path is named in two places, as `OH3.jpeg` already is.** In `photos.ts` the `n0005` row carries `source: "Updated Format/WhatsApp Image 2026-12-06 at 11.55.07.jpeg"`. In `build-photos.py` a small `LATER_FRAMES = {"n0005": <same path>}` is merged into `event_files()`, and the path is added to `LATER` with `"2026-12-06"`, so `provenance()` gives `owner-supplied 2026-12-06`. `check_sources()` already stops the build if a published id has no file, and the ledger test checks that `n0005` exists in `EVENT_FRAMES`. Together these catch a mismatch.
   - *Alternative:* a new shared JSON for later-supplied files. Rejected for one file: it adds a third registry for the ledger test to reconcile.

3. **Description and focal region.** Alt text: "A striped fairway and a long bunker below a terraced garden with two thatched gazebos, tall trees and a blue sky behind". The focal region is the gazebos and garden terrace, about `f(0.3, 0.42, 0.45, 0.22)`, measured on the file during implementation. It must stay visible in the pinned desktop box, which crops the sides of a 4:3 image when the box is taller than 4:3. At 4:3 nothing is cropped. No faces, so the S-10 rule against fading people does not apply.

4. **Widths 640 and 1280.** The ratio is 1.333 ≥ `WIDE_RATIO` 1.3, so `publishedWidths()` gives `[640, 1280]`. The card's `sizes` is `(max-width: 960px) 92vw, 560px`, and the card is at most 560 CSS px wide, below the 1280 px source.

5. **`s0114` is held back, not given another place.** The owner asked for a swap on the Learn card only; nothing asks for the group photograph elsewhere. Reason: "Replaced on the Learn card by the owner's fairway photograph on 6 Dec 2026; no other place." Its `s0114-480/960.webp` files and its `photo-measures.json` entry go when the pipeline runs.

6. **Learn's fades are longer: top 24%, sides 12%, bottom 20% as before.** These are set by `.cs-pillar__img img[data-photo="n0005"]` in `c-suite.css`. Under the shared 7% top and 4% sides, which were sized to keep the people at the edges of the old group photograph, the bright sky ended in a soft box (task 3.2). The fairway has no one at its edges, and its focal region (x 0.30–0.72) is well inside 12%. The values follow the sign-in fairway (26/22/18/22). Scoping by the photograph's id leaves Connect and Play as they were.
   - *Alternative:* raise only the top fade. Rejected after looking: the sky's straight sides also read as an edge at the corners.

## Risks / Trade-offs

- [The sky is bright at the top edge (measured 0.462), so the card could show a light band] → It did under the shared fades; decision 6 fixed it. The dissolve requirement asks for exactly this ("long enough that a bright sky does not read as a blurred rectangle").
- [The WebKit golf-shot tests fail under machine load] → Seen on this change and, once, on HEAD. The final run of the change passed cleanly; see the task 3.3 notes.
- [WhatsApp recompressed the source, so it may look soft at 1280 on a 2× screen] → It is never shown above 560 CSS px. Look at it at 2× before pushing. If it is soft, ask the owner for the original.
- [The modified requirement exists only in two open changes, not yet in `openspec/specs/c-suite-site`] → Archive `rename-gg8-to-c-suite-coaching-golf` and `c-suite-seamless-korean-course-photos` before this one. The tasks say so.
- [A cached old page keeps asking for `s0114-*.webp` after deploy] → Those requests 404 and the card shows an empty faded box until the page reloads. This is the same as every earlier photo swap; HTML is not cached long.

## Migration Plan

Build the derivatives locally with `build-photos.py --only photos`, commit them with the code, push to `main-clean`, and check `/c-suite` on ajarin.org. To roll back, revert the commit: the `s0114` files come back with it.
