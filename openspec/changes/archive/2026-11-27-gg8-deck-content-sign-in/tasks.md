> Built and verified on the NTFS copy before this change was written up; each task records its check.

## 1. Content from both decks

- [x] 1.1 Rewrite `web/src/content/gg8-copy.ts` from both decks, with slide references, the Bahasa lines, and no marketing agent. Verify: `tests/unit/gg8-copy.test.ts` checks:
  - the eight-stop draft agenda, labelled as a draft in both decks' words
  - the pillars, values, masterclass, guest experience and identity
  - no SWA, magazine or editorial wording
  - no price, date, venue or person
- [x] 1.2 Set `GG8_NAMES` to the proposal deck's lineup. Verify: `tests/unit/gg8-brand.test.ts` checks:
  - the values
  - only the registry spells a name
  - the two retired spellings are absent
  - no "SWA" anywhere under `src/`

## 2. Pages

- [x] 2.1 Rewrite `/gg8` and add `/gg8/program` and `/gg8/about`, as bare semantic HTML with in-page navigation. Verify: e2e checks each page's headings and items.
- [x] 2.2 Enrich `/gg8/membership` with the eligible positions and three steps to join. Verify: e2e shows a single price amount (Rp 5.000.000) and a sign-in link carrying the return page.
- [x] 2.3 Add the GG8 navigation and signed-in state to `(gg8)/layout.tsx`. Verify: e2e shows every public GG8 page carries Home, Program, About and Membership, with no CCG chrome and no "SWA".

## 3. Sign in with a CCG account

- [x] 3.1 Add `/gg8/sign-in` (page), `/gg8/session` and `/gg8/sign-out` (handlers), and `GG8_SIGN_IN` / `GG8_HOME_AFTER_SIGN_IN` in `gg8-access.ts`. Verify: `tests/db/gg8-sign-in.test.ts` checks:
  - success lands on the return page, or on `/gg8/membership` without one
  - disallowed `next` values are ignored
  - a failure goes back to `/gg8/sign-in` with `error=signin`
  - another origin gets 403
  - sign-out revokes the session and lands on `/gg8`
- [x] 3.2 Point the apply page, the staff page and the applications handler's form branch at `/gg8/sign-in`. Verify:
  - `gg8-access.test.ts`, `gg8-applications-route.test.ts` and `gg8-gate-coverage.test.ts` (all GG8 pages and handlers listed)
  - e2e: apply → 307 `/gg8/sign-in?next=/gg8/membership/apply`
  - e2e: creating a CCG account from GG8 lands on apply
  - e2e: wrong credentials stay on GG8
  - e2e: staff signed out → `/gg8/sign-in`

## 4. Docs and checks

- [x] 4.1 Update the GG8 section of `web/PRODUCT.md`. Verify: it lists the pages, the GG8 sign-in, the name lineup, and the decks as sources, with no marketing agent.
- [x] 4.2 Run the full suite on the NTFS copy. Verify:
  - 311 of 312 unit and DB tests pass; the lab-bridge test needs `../lab` and passes in the G: repo
  - 39/39 e2e pass
  - typecheck is clean
