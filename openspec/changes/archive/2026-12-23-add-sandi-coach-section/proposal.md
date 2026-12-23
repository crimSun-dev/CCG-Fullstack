## Why

`/coach` presents CK Song and Erry Sunarli. The owner (23 Dec 2026) wants Sandi Benedicta presented there as a coach too, below Erry.

## What Changes

- **Sandi's section on `/coach`**, under Erry Sunarli's and above "Coaching program benefits": name, role "Creation Director", description and photograph, in the same type and arrangement as Erry's.
- **Sandi's description.** Like the others it is the person's bio: editable at `/admin`, and shown on `/team` too.

### Wording

- **Role:** Creation Director (unchanged; slide 29 of the 2026 deck)
- **Description:** Sandi Benedicta is Creation Director at CK Coaching Group (CCG). Sandi is also one of its coaches.
- **No tagline.** CK Song's comes from the deck and Erry's from his own site. Nothing supplied gives one for Sandi, and none is invented.

### The owner's choices (23 Dec 2026)

1. A short description with only known facts; more can be added at `/admin`.
2. The existing `SANDI.jpg` for now, to be replaced when a larger photograph is supplied.
3. The title stays "Creation Director" on every page.

### Not in this change

A new photograph, a tagline, links or contact details for Sandi, and any change to CK Song's or Erry Sunarli's section. The page keeps its name, "The coach".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ccg-public-site`: the requirement for the people on `/coach` is replaced by one that covers three, keeping its rules for the first two; a new requirement covers Sandi's photograph there.

## Impact

- **Page and styles:** `web/src/app/(ccg)/coach/page.tsx`, `web/src/styles/site.css`, `web/src/content/deck-copy.ts`.
- **Data:** `web/prisma/seed.ts` and one data-only migration, which runs on production during the deploy build. No schema change.
- **Photographs:** none built. The published team portrait `p-sandi-392.webp` is used again.
- **Tests and docs:** unit, database and Playwright tests; `web/PRODUCT.md` and `web/DESIGN.md`.
