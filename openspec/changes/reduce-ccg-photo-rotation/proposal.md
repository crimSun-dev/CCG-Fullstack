## Why

The CCG site turns through too many photographs: 96 close-ups across 17 living fields, so no single one is seen. On 4 Dec 2026 the owner supplied the photographs each section should have, photographs of the ones to take away, and a rule for what a section does with one, two or more.

## What Changes

**Behaviour follows the number of photographs in a section**
- **One:** it opens through the CCG mark once, from its close-up, and stays as the background. It never goes back. With reduced motion or no JavaScript it is the background from the start.
- **Two:** they alternate, with today's mechanism and timing.
- **Three or more:** unchanged.
- **The fewer the photographs, the larger their close-ups.** One or two fill the free part of the section in proportion, instead of floating small in it.
- "Pause photos" appears only where a field keeps changing.

**Photographs change** (full table in design.md, "Photo brief")
- 15 fields remain, holding 28 close-ups.
- Home: the vision section has two. "The job of a CEO" has none. The band below "Coaching program benefits" shows the supplied Power Talk group photograph in place of the near-identical one there now.
- `/philosophy`: the opening, Vision and Benefits have two each; Mission, Purpose and Values have one each. The three dinner photographs in Benefits go.
- `/why`: the research section has two. The opening and the last section become type only. "The forces on a CEO" is untouched.
- `/programs`, its three detail pages and `/contact`: one photograph each in the opening. `/locations`: four.
- Removed: the photo strips on `/coach` and the three program detail pages, the `/locations` gallery, the four photographs beside the `/contact` address, the seminar-room photograph on `/why`, and the four event photographs on `/team`.
- The "Get in touch" panel shows one photograph, the same on Home and on all nine inner pages that end with it.

**Photographs are shown properly**
- Tall photographs and photographs under 1920 px, which cannot open today, can open. Small ones stand beside the words on wide screens instead of being stretched.
- The owner's two crops are respected everywhere those photographs appear.
- Words over a photograph that stays meet WCAG AA permanently.

**Clean-up:** close-ups, files, components and styles with no use left are deleted.

### Not in this change
- The opening animation and every timing constant.
- Home's other bands and program rows, the team portraits, the C-Suite pages, and any copy.

### Owner decisions (4 Dec 2026)

1. The Home photograph replaces the one below "Coaching program benefits".
2. Reduce everywhere the first draft asked about, and remove everything in the Removed Parts folder. Keep "The forces on a CEO". Remove every image from Home's "The job of a CEO".
3. The two Benefits photographs replace the dinner photographs. Mission, Values and Benefits belong to `/philosophy`.
4. Use the small Values and Office files as they are.
5. Leave Home's program rows alone; follow the folders.
6. Consent is confirmed for the four new photographs.
7. Push when finished. The owner iterates from the live result.
8. Three more captures were added on 4 Dec at 22:07: the dinner strip on `/philosophy`, the seminar room on `/why`, and all four event photographs on `/team` (the portraits stay).
9. `/locations` shows only the Office photographs, and `/contact` only its one.
10. After the first push: the empty space on the right of the two `/philosophy` opening photographs, and the two-photograph strip on `/why`, go.
11. The fewer the images, the bigger the bubble: two should fill more of the screen, in reasonable proportion.

**One assumption.** The owner did not say which Vision section the Vision folder is for, so its pair is used in both: Home's and `/philosophy`'s.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ccg-public-site`: where living fields stand, how a field behaves with one, two or more photographs, when Pause is offered, how the ledger accounts for frames, and the closing panel's photograph. This capability is not in `openspec/specs/` yet: it is introduced by `update-ccg-site-photos-testimonials-programs` and amended by `rename-gg8-to-c-suite-coaching-golf`. **Archive in that order, then this change.**

`motion-stability` (from `stabilize-motion-across-browsers-and-devices`) is a constraint here, not a delta.

## Impact

- **Code (`web/`):** `src/lib/living-field.ts`, `src/components/` (`LivingField`, `LivingPhotos`, `LivingSection`, `PageHead`, `scenes/EnquireBand`; `FrameScatter` is deleted), `src/content/` (`closeups.ts`, `closeup-crops.json`, `photos.ts`, `photos-held-back.json`, `photo-measures.json`, and new `photo-brief.json` and `frame-crops.json`), `src/styles/site.css`, `scripts/build-photos.py`, and the CCG pages.
- **Published files:** `public/photos` and `public/closeups` are rebuilt. Fewer files and bytes overall.
- **Tests:** the close-up, ledger, contrast, living-photo, photo-page, photo-motion and motion-stability suites encode the old rules and are rewritten to the new ones.
- **Docs:** DESIGN.md and PRODUCT.md.
- **Other open changes:** tasks 8.4, 9.5 and 10.x of `update-ccg-site-photos-testimonials-programs` review photographs this change removes, so this lands first. Its ledger rule becomes 89 frames. The real-tablet pass of `stabilize-motion-across-browsers-and-devices` (5.3) is best done on this result.
- **No change** to APIs, databases, dependencies or environment variables.
