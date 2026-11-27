## Why

The GG8 TC section showed only the first event-concept deck. The owner has since produced `GG8/GG8_Training_Club_Proposal.pptx` and wants the section's content to be complete and rich from both decks, as a bare skeleton before any visual design. Visitors also need to sign in with their CCG account without being sent off to CCG's login page. The magazine marketing agent in the decks only handles promotion, so the owner asked for it to be removed from every page.

## What Changes

- **New pages:**
  - `/gg8/program`: the eight-stop draft day, the masterclass, on the course, and the guest experience.
  - `/gg8/about`: the gold/white/green identity, the name lineup with "Good Game", delivery by CCG, outcomes, and the first event.
- **Rewritten home page:** `/gg8` now has the club, its three pillars, why convene, and the closing line.
- **Enriched membership page:** `/gg8/membership` adds the eligible positions and three steps to join. The price and plan are unchanged.
- **New GG8 sign-in:** `/gg8/sign-in`, with handlers `/gg8/session` and `/gg8/sign-out`. It signs in a CCG account and keeps the visitor in the GG8 section.
  - Creating an account, Google sign-in and password reset still use CCG's pages, and return to the application.
  - The apply and staff pages now send signed-out visitors to `/gg8/sign-in` instead of CCG's `/login`.
- **Navigation:** every GG8 page carries a bare GG8 nav (Home, Program, About, Membership) and shows who is signed in.
- **Names:** the lineup now follows the proposal deck. "GG8 Training Club", "Golden G8 (Gate) Training Club", "Grand Golf 8 Training Club", "Go Go Training Club" and "Golf Group 8 Training Club" return, each with its job. Two spellings stay retired: "Golden G8 Gate" and "Golf 8 (Business) Training Club".
- **BREAKING (content):** the magazine marketing agent's name, columns and lines are removed. "CCG × <agent>" reads "CCG", and the delivery section shows CCG's role only.
- Still bare: unstyled semantic HTML, no visuals.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `gg8-site`: the public pages (adds program and about), names, content sources (both decks, no marketing agent), and indexing. Adds the GG8 navigation and the GG8 sign-in page.
- `gg8-membership`: signed-out visitors to the apply and staff pages go to the GG8 sign-in page, and an anonymous form post is redirected there.

## Impact

- **Routes:** new `(gg8)/gg8/program`, `about`, `sign-in`, `session` and `sign-out`; changes to the GG8 layout, home, membership, apply and staff pages, and the applications handler.
- **Libraries:** `gg8-brand.ts` (the lineup), `gg8-access.ts` (`GG8_SIGN_IN`, `GG8_HOME_AFTER_SIGN_IN`), and `content/gg8-copy.ts`, rewritten from both decks.
- **Tests:** the brand, copy, access, applications-route and gate-coverage unit tests; a new DB test `gg8-sign-in.test.ts`; and the e2e suite `gg8.spec.ts`.
- **Docs:** `web/PRODUCT.md`. No database or build changes.
