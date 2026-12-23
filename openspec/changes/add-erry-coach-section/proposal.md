## Why

`/coach` presents CK Song alone, although Erry Sunarli runs CCG in Indonesia, where the head office is. The owner (23 Dec 2026) wants Erry presented there in his own section, CK Song titled "Head of Coach", and a new photograph of Erry in the team.

## What Changes

- **Team photograph.** Erry's portrait on `/team` and in Home's team strip becomes `PEOPLE/ERRY SUNARLI MANAGEMENT.jpeg`. The old `ERRY.jpg` is held back, not deleted.
- **CK Song's title.** "CCG Founder" becomes "Head of Coach" wherever his role is shown: `/coach`, `/team` and Home's team strip.
- **Erry's section on `/coach`.** Directly under CK Song and above "Coaching program benefits": name, tagline, role "GM Indonesia", description, and the photograph `PEOPLE/ERRY SUNARLI for COACH.jpeg`.
- **Erry's description.** As with CK Song, it is the person's bio: editable at `/admin`, and shown on `/team` too.

### Proposed wording (for the owner and Erry to confirm)

- **Tagline:** Speaker, author and guest lecturer
- **Role:** GM Indonesia
- **Description:** Erry Sunarli leads CCG in Indonesia. He studied International Relations at Universitas Gadjah Mada and was named among SWA magazine's Top 10 Indonesia Future Business Leaders in 2012. In 2013 the company he led was recognized as a Best of the Best Corporate Transformation Company. He speaks at events, is a guest lecturer at universities, and wrote *Recipe of Life*.

Every fact comes from his own site, https://www.errysunarli.com/ (read 23 Dec 2026), except his CCG title, which is on slide 29 of the 2026 deck. The site writes "HI Fisipol UGM", expanded here to International Relations at Universitas Gadjah Mada. It does not name the company, and it says nothing about coaching credentials, so the description claims none.

### Assumptions

1. "Head of Coach" is used exactly as the owner wrote it.
2. Home's welcome note keeps its signature "CK Song, PhD, CCG Founder": it is the deck's own text and says who founded CCG, not his team title.
3. The page keeps its name, "The coach", in the heading, the navigation and the passage.

### Not in this change

New links or contact details for Erry, changes to CK Song's portrait, tagline or bio, a photo field in `/admin`, and retouching the background of either photograph.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ccg-public-site`: adds requirements for the two people on `/coach`, their titles, and Erry's two photographs; widens the photograph-source rule to name owner-supplied portraits, which the site already shows but the rule does not mention.

## Impact

- **Page and styles:** `web/src/app/(ccg)/coach/page.tsx`, `web/src/styles/site.css`, `web/src/content/deck-copy.ts`.
- **Photographs:** `web/scripts/build-photos.py`, `web/src/content/` (`photos.ts`, `portrait-crops.json`, `photos-held-back.json`, `photo-measures.json`), `web/public/photos/`.
- **Data:** `web/prisma/seed.ts` and one data-only migration, which runs on production during the deploy build. No schema change.
- **Tests:** unit, database and Playwright, including a contrast test that uses Erry's old dark portrait as its example.
- **Docs:** `web/PRODUCT.md`, `web/DESIGN.md`, `web/README.md` (it still lists Erry's title as undecided).
- **Other change:** this replaces open task 5.4 of `update-ccg-site-photos-testimonials-programs` (Erry's description).
