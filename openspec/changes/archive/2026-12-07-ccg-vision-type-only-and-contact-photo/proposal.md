## Why

On 7 December 2026 the owner sent three WhatsApp requests about the live CCG site (screenshots in `Assets/Changes/`):

1. **06:59, "delete below photo in ccg. Opening page."** The screenshot shows Home's Vision section ("Our vision is to unlock the potential of every leader that impacts…") with the Power Talk group photograph (`c0035`) in its circle.
2. **07:00–07:02, "change below photo … Use this photo in Contact."** The first screenshot shows `/contact` opening over the five colleagues at a restaurant table (`n0001`). The photo the owner sent is four colleagues in dark clothes on a Seoul street, in front of the shopfronts "본점" and "백켄치킨". It is the same photograph as `c0025`, the one the owner already chose for the "Get in touch" panel.
3. **09:21, "Please also delete 2 photo on Vision."** The screenshot shows the Vision section of `/philosophy` with CK Song speaking before the Power Talk 2.0 slide (`c0058`). Vision's two photographs, `c0035` and `c0058`, take turns there.

**Owner decision, confirmed in planning on 7 Dec 2026:** both Vision sections, on Home and on `/philosophy`, become words only. The Power Talk group photograph keeps its own still place in the band below "Coaching program benefits" on Home.

## What Changes

**Vision becomes words only, on both pages**
- Home's Vision section loses its living field. The vision line stays, on the paper field with the construction emblem behind it. Home then has no field that changes, so it shows no "Pause photos" control.
- The Vision section of `/philosophy` loses its living field and stands as words only, in the same place and at the same measure as its neighbours. The page keeps its "Pause photos" control, because its opening and Benefits still hold two photographs each.
- `c0058` (CK Song before the Power Talk 2.0 slide) has no place left on the site, so it is held back with the owner's request as the reason. Its published photographs and close-ups are deleted.
- `c0035` loses its close-up. Its still place in Home's benefits band is untouched.

**Contact opens on the Seoul street photograph**
- The opening of `/contact` holds one photograph, `c0025`, in place of `n0001`.
- **The owner's one-photo rule applies in full.** The close-up opens once through the CCG mark into the whole photograph and stays as the opening's background. It never goes back to the close-up and never opens again, whatever the visitor does on the page. No "Pause photos" control is shown. With reduced motion or without JavaScript, it is the background from the first paint.
- `c0025` is tall (1868 × 4000). It therefore stands on the side of the opening away from the title and fades into the ground, as the tall Values photograph does on `/philosophy`. On a phone it spans the width above or below the title. No face lies behind the words.
- `c0025` keeps its still place in the "Get in touch" panel. `/contact` does not end with that panel, so it never appears twice on a page. It is now also published at 1440 and 1868 px, so it can open. Its 480 and 960 px files keep their bytes.
- `n0001` has no place left, so it is held back with the owner's replacement as the reason. Its published photographs and close-ups are deleted.

**The brief follows the owner**
- `photo-brief.json` and the supplied folders under `Assets/Updated Format/CCG` record the 7 December brief. The Vision folder leaves the brief. The Contact Us folder holds the Seoul street photograph, matched to `c0025`. The three screenshots join `Removed Parts` as the record of what was taken away.

### Not in this change
- Every other photograph, field, section and still place. The opening animation and its timings. All copy. The C-Suite pages.
- The WhatsApp HD file of the street photograph is not needed, because the site already holds `c0025` from the original download. If it later turns out to be a different shot, design decision 2 covers it.

## Owner revision (7 Dec 2026, after the first push)

The owner then asked for Home's Vision to keep one photograph: the one not shown in the 06:59 screenshot, which is CK Song before the Power Talk 2.0 slide (`c0058`). So:
- **Home's Vision holds `c0058` alone.** As a field of one it follows the one-photo rule in full. The close-up stands in the band below the line. It opens once through the CCG mark and stays, and Home shows no "Pause photos". With reduced motion or without JavaScript it is in place from the first paint. On a wide screen it rests behind the whole section, with the line turned white over the veil. On a phone it rests in the band below the line with short edges, so the line keeps its ink on the white field.
- **`c0058` is no longer held back.** It returns to the ledger, the brief's `Vision` folder (Home only) and its close-up. The rebuilt files are byte-identical to those served before 7 Dec, so they keep their names.
- **Unchanged from the first push:** the group photograph `c0035` stays out of Home's Vision. The Vision section of `/philosophy` stays words only. `/contact` keeps the Seoul street photograph.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `ccg-public-site`: "Every public marketing page shows framed photography" (Vision cleared on Home and `/philosophy`; `/contact` shows the Seoul street photograph; the ledger counts 90 frames, the 6 December fairway included, with two more held back) and "Living photograph fields" (where fields stand: no longer Home's Vision or the Vision of `/philosophy`). A new requirement states that the opening of `/contact` follows the one-photo rule with its tall photograph. This capability is still only in open changes: `update-ccg-site-photos-testimonials-programs`, amended by `rename-gg8-to-c-suite-coaching-golf` and `reduce-ccg-photo-rotation`. **Archive it after those three.**

## Impact

- **Code (`web/`):** `src/app/(ccg)/page.tsx` (Vision without `LivingPhotos` or `data-stage`), `src/app/(ccg)/philosophy/page.tsx` and `src/components/LivingSection.tsx` (a section with no field, words only), `src/content/closeups.ts` (`vision` and `philosophy-vision` removed; `contact` → `c0025`), `closeup-crops.json` (remove `c0035`, `c0058`, `n0001`; add `c0025`), `photo-brief.json`, `photos.ts` (`c0058` and `n0001` leave `EVENT_FRAMES`; `n0001`'s source path changes), `photos-held-back.json`, `photo-measures.json`, and `src/styles/site.css` (the Vision field's rules that no longer have a use).
- **Published files:** deleted: `public/photos/c0058-*` and `n0001-*`, and `public/closeups/c0035-*`, `c0058-*` and `n0001-*`. Added: `public/photos/c0025-1440` and `c0025-1868`, and `public/closeups/c0025-*`. Built by hand with `scripts/build-photos.py`.
- **Assets (untracked):** files moved within `Assets/Updated Format/` as design decision 4 says. Nothing is deleted.
- **Tests:** `photo-brief`, `photo-ledger`, `closeups`, `framing-contrast` and `photo-sidecars` (unit); `single-photo`, `living-photos` and `photo-pages` (e2e). They are rewritten to the new brief, and none is loosened.
- **No change** to APIs, databases, dependencies or environment variables. Deploy is the usual push to `main-clean`, then a live check on ajarin.org.
