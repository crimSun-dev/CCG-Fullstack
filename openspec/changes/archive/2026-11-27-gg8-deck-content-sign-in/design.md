## Context

See proposal.md (Why) and the specs. This change records work already built and tested on the NTFS copy. It builds on the archived `separate-gg8-site-membership`:
- the `(gg8)` root layout
- GG8's own database and the membership application
- `lib/return-to.ts`, whose allowlist is only `/gg8/membership/apply`

## Goals / Non-Goals

**Goals:**
- Every piece of content in both decks has a place on a GG8 page, organised by topic rather than by slide.
- A visitor never leaves the GG8 section to sign in, and is never left on a CCG-chrome error page.

**Non-Goals:**
- Visual design, the crest, or the gold/white/green palette. Those come with the design pass.
- GG8 registration or password reset of its own. CCG's pages do these, and they return to the application.

## Decisions

### D1. Content organisation
Three content pages plus the listing:
- `/gg8`, the home page: the club, its pillars, why convene, and the closing line.
- `/gg8/program`: the day, the masterclass, the course and the guest experience.
- `/gg8/about`: the identity, names, delivery, outcomes and the first event.

`content/gg8-copy.ts` notes each section's source slides: P is the proposal deck, E is the event concept deck. Where the two decks overlap, the proposal's English wording leads, and the concept deck adds its Bahasa Indonesia lines and detail (for example the Team format, Course and Clubhouse moments).

*Why:* the proposal deck is newer and was written by the owner. The concept deck's Bahasa lines and extra detail are kept, as requested.

### D2. Removing the marketing agent
- "CCG × <agent>" becomes "CCG".
- The delivery section becomes "Delivered by CCG". It lists CCG's items from both decks, and moves the decks' "shared responsibilities" to "Also part of delivery".
- "A discussion proposal for CCG × <agent>" becomes "… for CCG".
- The brand test and the copy test both fail if "SWA" appears under `src/` or in the copy.

### D3. Names
- `GG8_NAMES` holds the proposal deck's eight names.
- The rule that only the registry spells a name stays.
- Only spellings outside the deck stay retired: "Golden G8 Gate" and "Golf 8 (Business) Training Club".

### D4. GG8 sign-in
- **The page:** `/gg8/sign-in` is a server page with a plain form posting to `/gg8/session`.
- **The handler:** `/gg8/session` is a route handler, which can't share the page's segment. It does the following:
  - checks the request is same-origin
  - calls `sessionService().login`
  - sets the same `ccg_session` cookie as `/login`
  - on success, sends the visitor to `safeNext(next) ?? "/gg8/membership"`
  - on failure, sends them to `/gg8/sign-in?next=…&error=signin`
- **Sign-out:** `/gg8/sign-out` revokes the session like `/admin/logout`, but returns to `/gg8`.
- **Where the gates send people:** `GG8_SIGN_IN` and `GG8_HOME_AFTER_SIGN_IN` live in `lib/gg8-access.ts`, because route files may export only handlers. `requireGg8Member`, the staff page, and the applications handler's form branch all redirect there.
- **The layout:** it reads the session to show the signed-in state, so all GG8 pages render on request.
- *Rejected:* a GG8 copy of registration and password reset. That would duplicate CCG's account flows for no gain, and accounts stay CCG's.

## Risks / Trade-offs

- **[Risk] Some proposal slides read as internal planning ("What success looks like", "The first GG8 event") and are now public.** → They're kept because the owner asked to keep everything. Each is one section in `gg8-copy.ts`, so the owner can drop it with a copy-only edit.
- **[Trade-off] Google sign-in, registration and password reset show CCG's pages.** → Accepted. They are CCG account flows, and each returns to the application.
- **[Trade-off] The layout reads the session on every GG8 page.** → Accepted at this traffic. One indexed session lookup.

## Migration Plan

Deploy as usual by pushing to `main-clean`. There are no database or environment changes. Rollback means redeploying the previous build.
