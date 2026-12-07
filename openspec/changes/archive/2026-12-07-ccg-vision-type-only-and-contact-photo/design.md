## Context

See proposal.md for the owner's three requests. These facts shape the approach (all paths under `web/` unless stated):

- **Fields come from data.** `src/content/closeups.ts` `FIELDS` names each living field and its close-ups. `vision` is hand-placed: `c0035` above the line and `c0058` below it. `philosophy-vision` is `behind(…, "c0035", "c0058")`. `contact` is `head(…, "n0001")`. `photo-brief.json` is the owner's brief as data. `tests/unit/photo-brief.test.ts` holds `FIELDS` and the brief together. When `Assets/` is present, it also checks that each brief folder under `Assets/Updated Format/CCG` holds exactly the files the brief names, and that `Removed Parts` holds exactly the brief's `removed[].captures`.
- **Behaviour follows the count** (`behaviourOf` in `src/lib/living-field.ts`): 0 → none, 1 → stays, 2+ → turns. With one photograph, `LivingPhotos` renders `.living__rest`, the resting backdrop, and the engine opens it once through the mark. This is the owner's one-photo rule. Home has no other field, so with `vision` gone it has no Pause control. `/philosophy` keeps one, because `philosophy` and `philosophy-benefits` hold two each.
- **Reach.** `backdropOf()` gives `reach: "side"` for a frame that is tall or under 1600 px. `.page-head > [data-reach="side"]` already exists in `site.css`. `/philosophy` Values (`s0102`, 1024 × 1600) is the working one-photo, tall, side-reach example.
- **`c0025` is the owner's street photograph.** It is 1868 × 4000, `kind: "panel"`, `page: "enquire-band"`, the still frame of every "Get in touch" panel, published at 480/960. `/contact` is the one page without that panel. A frame with a still place may also open in a field (spec, ledger rule). Once `c0025` is in a brief folder with `fields`, it joins `OPENS` (`photos.ts`, `build-photos.py`). `publishedWidths()` then gives it `[480, 960, 1440, 1868]`.
- **The ledger.** `photo-ledger.test.ts` counts each set as published plus held back. A frame with no still place and no field fails "publishes a frame without a still place only when a living field opens it". Today `c0058` (page `fields`) is opened only by the two Vision fields, and `n0001` (page `fields`) only by `contact`.
- **Where checks run.** `G:` is exFAT: vitest, `tsc` and lint run in place. `next build --webpack` and Playwright run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`, synced from `web/`. `build-photos.py` is run by hand.

## Goals / Non-Goals

**Goals:**
- Do the owner's three requests through the existing brief, ledger and pipeline, so every guard still covers the result.
- Keep the one-photo behaviour of `/contact` exactly as it is now. Only the photograph changes: the same engine, the same opening, no Pause, the same reduced-motion rest.
- Keep every other published file byte-identical, `c0025-480/960` included.

**Non-Goals:**
- Redesigning the Vision sections. They keep their words, measure and the paper field's construction emblem (Home), and only the photographs leave.
- Any change to the living-field engine, its timings or the opening animation.
- Publishing the WhatsApp screenshots.

## Decisions

1. **Vision has no field at all, rather than an empty one.** Home's `<section className="vision">` loses `<LivingPhotos field="vision" />` and its `data-stage`. Without `data-stage` the section is not a stage, so `.is-taken` never applies and the line keeps its paper colours. `FIELDS` loses `vision` and `philosophy-vision`. On `/philosophy`, `LivingSection` takes an optional `field`, as `PageHead` already does. Without a field it renders `living-section living-section--type`, with the same words column and no `data-stage`, `data-photos` or `LivingPhotos`.
   - *Alternative:* keep the fields with zero spots (`behaviourOf(0) = "none"`). Rejected: `layout()` has no 0-photo layout, the brief test would still list them, and an empty stage would still take a veil.
   - CSS that only served Home's photographs goes: `.vision[data-stage]`, `.vision .living*`, `.vision.is-taken …`, `.vision .living__pause`, the phone rules for them, and `.vision` in `:is(.vision, .living-section) .living--2 .living__pause`. `.vision__field` keeps its base rules. Only its `.is-taken` fade goes.

2. **Contact reuses `c0025`, and no new frame is made.** The photograph the owner sent is `c0025`: same four people, same pose, same "본점"/"백켄치킨" shopfront. `contact` becomes `head("Four colleagues in dark clothes standing together on a Seoul street", "c0025")`. `c0025` keeps `page: "enquire-band"` as its one still place and opens in the `contact` field as well, which the ledger allows. It gets a new close-up crop in `closeup-crops.json`: the four faces and upper bodies, roughly centre (0.5, 0.5), share ~0.5, ratio ~0.85. Measure it on the file, keeping every face fully inside.
   - *Fallback:* the user may save the owner's WhatsApp HD file. If that is a different shot from the same moment (task 1.2 compares them), it becomes a new frame `n0006` in a new set `dec7`, following the `n0005` precedent (`LATER`, consent `owner-supplied 2026-12-07`), and `c0025` stays only in the panel. The specs do not change either way.
   - *Alternative:* a new frame from the WhatsApp copy anyway. Rejected: it would publish a smaller, recompressed copy of a frame we already hold at full resolution, and put two files of one moment in the ledger.

3. **`n0001` and `c0058` are held back, with the owner's words as the reason.** `photos-held-back.json` gains two entries:
   - `CCG/IMG-20261202-WA0058.jpg`: "Removed by the owner on 7 Dec 2026 with both photographs of Vision; no other place." (Its 1280 px copy WA0059 is already held back.)
   - The old Contact file at its new path: "Replaced in the /contact opening by the owner on 7 Dec 2026 with the Seoul street photograph (c0025); no other place."

   Both rows leave `EVENT_FRAMES`, as `s0114` did. `n0001`'s `source` no longer resolves through `supplied()`, because it leaves the brief. The ledger test's `dec4` check becomes `["n0002","n0003","n0004"]` published plus the one held-back `dec4` source, still 4. `c0035` loses only its close-up. Its row and its band place are unchanged.

4. **The brief and `Assets/` say the same thing.** `photo-brief.json`:
   - `_` notes "as amended by the owner on 7 December 2026".
   - The `Vision` folder is removed.
   - `Contact Us` becomes `[{ "file": "WhatsApp Image 2026-12-04 at 13.48.19.jpeg", "frame": "c0025" }]`, the owner's own copy from `Get In Touch`, or the HD file if task 1.2 saves it.
   - `removed` gains three entries:
     - `{ captures: ["Screenshot 2026-12-07 095031", "WhatsApp Image 2026-12-04 at 13.41.23", "WhatsApp Image 2026-12-04 at 13.42.39"], field: "vision" }`
     - `{ captures: ["Screenshot 2026-12-07 095117"], field: "philosophy-vision" }`
     - `{ captures: ["Screenshot 2026-12-07 095049", "WhatsApp Image 2026-12-04 at 14.41.50"], field: "contact", closeups: ["n0001"] }`

   On disk under `Assets/Updated Format/CCG/` (untracked, moves only, nothing deleted):
   - The three screenshots are copied from `Assets/Changes/` into `Removed Parts/`.
   - `Vision/`'s two files and `Contact Us/`'s old file move into `Removed Parts/`, and the empty `Vision/` is removed.
   - The chosen street photograph is copied into `Contact Us/`.

   The held-back key for `n0001` is `Updated Format/CCG/Removed Parts/WhatsApp Image 2026-12-04 at 14.41.50.jpeg`. Putting everything taken away into `Removed Parts` keeps the brief test strict, with no new skip.
   - *Alternative:* leave `Assets/` alone and special-case the test. Rejected: it loosens a guard.

5. **The build.** Run `python scripts/build-photos.py --only photos`, then `--only closeups`. It should:
   - Add `photos/c0025-1440` and `-1868`.
   - Remove `photos/c0058-*` and `n0001-*`, and `closeups/c0035-*`, `c0058-*` and `n0001-*`.
   - Add `closeups/c0025-*`.

   `git status` must show nothing else changed. In particular, `c0025-480/960` and `c0035-*` in `photos/` must not change. If the script does not clean a now-unpublished file, remove it by path and note why. `n0001`'s source has moved, so `event_files()` no longer lists it, and the build must not exit on its absence. Check that the held-back path is not required to exist for publishing.

6. **Contrast and placement are checked, not assumed.** `c0025`'s `photo-measures.json` edge and p95 luma (street, pale facade) feed the existing title-over-photo contrast test for page heads. The opening gets the same veil as every head. If the title fails 3:1 at any width, raise only the contact head's veil and record the value. The focal region `f(0.15, 0.35, 0.7, 0.2)` (the faces) is already right for side reach.

7. **Owner revision: Home's Vision keeps `c0058` alone.** Decision 1 still holds for `/philosophy`. On Home, the section is a stage again (`data-stage`, `data-photos="1"`), and its `vision` field has one hand-placed spot: `c0058` at `[66, 100, 58]`, phone `[50, 100, 92]`, in the band below the line. The line keeps its paper colours until the photograph opens.
   - *Wide screens:* the resting photograph fills the section under the old Vision veil. The line turns white and the emblem fades on `.is-taken`, or from the first paint with reduced motion or without JavaScript. This is scoped to `min-width: 864px`, so on a phone the line never turns white on paper.
   - *Phones:* the rest keeps to the band below the line, with a 12%/8% mask, which is short because a long fade turns to grey fog on white. The veil there is light (0.16), because no words stand on it. This follows the one-photo rule's narrow-screen clause, with the line itself never over the photograph.
   - `c0058` leaves `photos-held-back.json` and returns to `EVENT_FRAMES` and `closeup-crops.json`, with the same row and crop as before 7 Dec. The rebuild reproduced its six files byte for byte, so `photo-revisions.json` is untouched.
   - The brief's `Vision` folder is back with `fields: ["vision"]` and `13.42.39` → `c0058`; that file moved back from `Removed Parts`. The `vision` removal entry now names `c0035`'s close-up and the two captures.

## Risks / Trade-offs

- [`c0025`'s pale facade sits behind the title on a phone and fails contrast] → Decision 6: the contrast test catches it, and only `/contact`'s veil is raised.
- [Side reach of a very tall photo in a half-width head leaves the faces small at 1440 px] → The spec caps enlargement at 1.1×, so the photograph cannot be blown up to fix it. Task 3.3 checks the faces at 1024, 1440 and 1920 px. If they are too small, set the head field's `tall` place for one photograph, as Values does, without changing the rule.
- [Home's Vision looks bare without its photographs] → It is what the owner asked for. The construction emblem stays behind the line. Before and after screenshots go to the owner with the push.
- [Moving files in `Assets/` is hard to undo if done wrong] → Moves only, listed in decision 4, with a `find` listing taken before (task 1.3). Nothing is deleted.
- [The WhatsApp HD photo is a different shot] → Decision 2's fallback. Only task 2.4 grows.

## Migration Plan

One commit per checkpoint on `main-clean`, by path, with no AI trailer. Push with the owner's go-ahead, then a live check on https://ajarin.org:
- `/` and `/philosophy` show Vision without photographs.
- `/contact` opens once onto the street photograph and shows no Pause.
- `/photos/c0058-1920.webp` and `/photos/n0001-1920.webp` answer 404.

Rollback: revert the commits and re-run `build-photos.py`. The `Assets/` moves are reversible by the listing from task 1.3.
