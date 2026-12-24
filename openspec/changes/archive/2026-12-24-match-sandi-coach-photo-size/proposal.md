## Why

On `/coach`, Sandi Benedicta's photograph is a close crop of head and shoulders, while CK Song's and Erry Sunarli's show them to the waist or below. Sandi's head is drawn about 1.7 times as large as theirs, and the frame is taller. Erry Sunarli asked (24 Dec 2026) for it to be more in proportion, the same size as his and Mr Song's.

## What Changes

- **A wider crop for `/coach`**, from the same photograph (`SANDI.jpeg`, 23 Dec 2026): Sandi is shown to below the waist, with head size, eye line and frame matching the other two.
- **The same frame at every width.** The photograph takes the width and height Erry's has, on phones too, and the same soft fade.

### Assumptions

- "Same size" means both the frame and the person inside it. The frames are already equally wide; the difference seen is mostly the crop.
- Only `/coach` changes. The portrait on `/team` and Home's team strip already matches the other four there.

### Not in this change

A new or retouched photograph, any wording, and CK Song's and Erry Sunarli's sections.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ccg-public-site`: the requirement for Sandi Benedicta's section on `/coach` gains the matching size.

## Impact

- **Photographs:** one new file, `p-sandi-coach-900.webp`, with its sidecar; `web/scripts/build-photos.py`, `portrait-crops.json` and `photo-measures.json`.
- **Page and styles:** `photos.ts`, `deck-copy.ts`, `coach/page.tsx`, `site.css`.
- **Tests and docs:** unit and Playwright tests; `web/DESIGN.md` and `web/PRODUCT.md`.
- No database, dependency or API change.
