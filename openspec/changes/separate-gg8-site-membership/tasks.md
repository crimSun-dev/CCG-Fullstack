> Run every test and build on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web` (`G:` is exFAT). Sync from `web/` without deleting anything, and keep `.env` out of the copy.
> Before moving files, read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md`, `not-found.md` and `layout.md`.
> Push to `main-clean`, the deploy branch. No Claude trailers.

## 0. Prerequisite

- [x] 0.1 Archive `add-gg8-training-club`, so `openspec/specs/gg8-training-club` and `openspec/specs/gg8-enquiry` exist. Verify: `openspec validate separate-gg8-site-membership --strict` passes with the REMOVED and MODIFIED deltas resolving.

## 1. Split the app into two root layouts

- [x] 1.1 Move into `src/app/(ccg)/` (with `git mv`):
  - `layout.tsx`, `not-found.tsx`, `page.tsx`
  - the folders `philosophy`, `why`, `programs`, `coach`, `team`, `locations`, `contact`, `privacy`, `account`, `admin`

  Leave the route-only folders where they are: `api`, `login`, `register`, `forgot-password`, `reset-password`, `avatars`, `lab`, `office`. Fix any relative imports. Verify: `tsc --noEmit` passes, and `next build` lists the same CCG URLs as before.
- [x] 1.2 Add `experimental.globalNotFound: true` to `next.config.mjs`. Add `src/app/global-not-found.tsx`, which renders CCG's `(ccg)/not-found.tsx` inside CCG's root layout, and `(gg8)/gg8/[...missing]/page.tsx`, which calls `notFound()` (design D1). Verify: e2e shows `/no-such-page` and `/programs/internship` → 404 with CCG's chrome, and `/gg8/nope` → 404 with GG8's bare page and no CCG chrome.
- [x] 1.3 Update the test imports for the move: `@/app/(ccg)/admin/page`, `@/app/(ccg)/account/page`, `@/app/(ccg)/admin/users/[id]/route`. Verify: the full unit suite passes.

## 2. Remove GG8 from the CCG site

- [x] 2.1 Delete `app/gg8/contact` and `app/gg8/enquiries`, plus their tests (`gg8-enquiries-route.test.ts`, and the GG8 parts of `lead-service.test.ts` and `gg8.spec.ts`).
- [x] 2.2 Remove the following:
  - In `lead-service.ts`: `submitGg8`, `judgeGg8Input` and `Gg8LeadInput`.
  - `GG8_INTERESTS`.
  - In `LeadForm`: the `action` and `identity` props.
  - `SiteNav`'s `gg8` prop and its GG8 entry in `navLinks`.
  - The root layout's `gg8=` prop.
  - The `/account` GG8 link.
  - `gg8Gate()` and its uses in `/login` and `/register`.

  Keep:
  - `lead.channel` and `account_id`, and their CHECKs.
  - `GG8_INTEREST_CODES` and `isGg8Interest`, with the comment updated to say they guard the old rows.
  - The mailer's `channel`.
  - The `/admin` channel column and filter.

  Verify:
  - `tests/unit/site-nav.test.ts` asserts the nav never has `/gg8`.
  - `staff-views.test.ts` asserts `/account` has no `/gg8` link and `/admin?channel=GG8` still filters.
  - The sign-in tests assert `/login?next=/gg8/membership/apply` shows no GG8 wording.
- [x] 2.3 Verify the public CCG enquiry flow is unchanged: the existing `leads.spec.ts`, `lead-service.test.ts` (CCG) and `lead-input.test.ts` pass, and posting `gg8-event` to `/api/v1/leads` → 400.

## 3. Names, return page and GG8 TC shell

- [x] 3.1 Set `GG8_NAMES` to `{ short, full: "Grand Golf Business Training Club", membership: "Grand Golf Business Training Club Membership" }`. Verify: `gg8-brand.test.ts` checks the values, the "only the registry spells a name" grep, and a new assertion that the five retired names appear nowhere under `src/`.
- [x] 3.2 Set `RETURN_PAGES` to `["/gg8/membership/apply"]` in `return-to.ts`, and narrow `requireGg8Member` to it. Verify:
  - `return-to.test.ts` accepts `/gg8/membership/apply`.
  - It rejects `/gg8`, `/gg8/contact`, `/gg8/membership/apply?x=1`, `/gg8/membership/apply/`, `//evil.example` and `https://evil.example/gg8/membership/apply`.
  - `sign-in-return.test.ts` and the Google round trip in `google-sign-in.test.ts` land on `/gg8/membership/apply`, and send `/gg8` to the role home.
- [x] 3.3 Add `src/app/(gg8)/gg8/layout.tsx`: a root layout with `<html lang="en"><body><main>{children}</main></body></html>`, no CSS imports, and the title template `%s | Grand Golf Business Training Club` (default `GG8_NAMES.full`). Also add `(gg8)/gg8/not-found.tsx`, which is bare. Verify: e2e on `/gg8` finds no `.site-head`, `.site-foot` or `link[rel=stylesheet]`, and no "CK Coaching Group" in the title.
- [x] 3.4 Add `(gg8)/gg8/page.tsx`, public: an `<h1>` with `GG8_NAMES.full`, the deck sections from `gg8-copy.ts` as headings and lists, the agenda as an `<ol>` with its draft label, and a link `GG8 TC Membership` to `/gg8/membership`. Update `gg8-copy.ts`: the description uses `GG8_NAMES.full`, and `GG8_INTERESTS` goes. Verify: e2e shows an anonymous visitor gets 200, the heading, the draft agenda 07:00 → 17:30, the link, and no robots `noindex`. `gg8-copy.test.ts` still passes.

## 4. GG8 TC database

- [x] 4.1 Add `web/prisma-gg8/schema.prisma` (`MembershipApplication`, `MembershipAttempt`; generator output `../src/generated/gg8-prisma`), and `web/prisma.gg8.config.ts` (`GG8_DIRECT_URL ?? GG8_DATABASE_URL`, with the `-pooler` strip). Add the migration `prisma-gg8/migrations/20261201000000_membership/migration.sql`, using the SQL in design D2, CHECKs and partial unique index included. Verify:
  - `prisma migrate deploy --config prisma.gg8.config.ts` applies cleanly to the test GG8 database.
  - `prisma migrate diff --from-config-datasource --to-schema prisma-gg8/schema.prisma --config prisma.gg8.config.ts` reports no drift.
- [x] 4.2 In `env.ts`, add optional `GG8_DATABASE_URL`, where blank means unset. It is rejected if it equals `DATABASE_URL` or `LAB_DATABASE_URL`. Add `lib/gg8-db.ts`, where `gg8Db()` gives one client per process, or `null` when unset. Verify: `env.test.ts` covers the two refusals and the blank-means-unset rule.
- [x] 4.3 Build and test wiring:
  - `package.json` `build` runs the GG8 `prisma generate` and a new `scripts/migrate-gg8.mjs`, which migrates only when `GG8_DATABASE_URL` is set and logs a skip otherwise.
  - Add a `db:gg8:migrate` script.
  - `tests/db/global-setup.ts` and `tests/e2e/global-setup.ts` migrate `TEST_GG8_DATABASE_URL`.
  - The guard refuses to run when `TEST_GG8_DATABASE_URL` equals `TEST_DATABASE_URL`, `DATABASE_URL` or `GG8_DATABASE_URL`.
  - Add a `.env.example` entry.

  Verify: the DB tests start from a fresh `TEST_GG8_DATABASE_URL`.
- [x] 4.4 Add `tests/db/gg8-schema-constraints.test.ts`. Verify the database rejects:
  - `position=MANAGER`
  - `plan_code=gg8-monthly` with `price_idr=1000000`
  - `status=ACTIVE`
  - an empty company
  - a second SUBMITTED row for one account

  It must accept a valid row.

## 5. Membership listing and application

- [x] 5.1 Add `content/gg8-membership-copy.ts`: `GG8_PLAN = { code: "gg8-monthly", priceIdr: 5000000, priceLabel: "Rp 5.000.000 per month" }`, the inclusions and terms from design D7 (each commented "owner to confirm"), and `POSITIONS` (CEO, Owner, GM). Verify: `gg8-membership-copy.test.ts` checks that the only currency amount is `Rp 5.000.000`, and that there are no dates, venues, person names or other prices.
- [x] 5.2 Add `(gg8)/gg8/membership/page.tsx`, public, showing:
  - an `<h1>` with `GG8_NAMES.membership`
  - the price label
  - the inclusions
  - the eligibility line
  - the 48-seat limit
  - the no-online-payment line
  - a link to `/gg8/membership/apply`

  Verify: e2e shows an anonymous visitor gets 200 and all of the above, and exactly one `Rp` amount.
- [x] 5.3 Add `lib/membership-service.ts` (`judgeMembershipInput`, and `createMembershipService({ prisma, mailer }).submit(input, account)`), and `mailer.sendMembershipNotice` for the Resend and log mailers. Verify:
  - `tests/unit/membership-input.test.ts` covers the verdicts: honeypot, no consent, a bad position, company and phone length limits, and a submitted name or email being ignored.
  - `mailer.test.ts` checks the subject `Grand Golf Business Training Club Membership: CEO, <company>`.
- [x] 5.4 Add `(gg8)/gg8/membership/applications/route.ts`, following design D4:
  - 403 for another origin
  - 503 when there's no GG8 database
  - 401, or a 303 to `/login?next=/gg8/membership/apply`, when signed out
  - 202 / 400 / 409 / 429 with `Retry-After: 600`
  - for a form post, 303 to `?application=…`

  Verify: `tests/unit/gg8-applications-route.test.ts` covers every branch.
- [x] 5.5 Extend `tests/db/membership-service.test.ts`. Verify:
  - The stored row has the account's id, name and email, the position, the company, `gg8-monthly`, 5000000, SUBMITTED and `email_status` SENT.
  - The CCG `lead` and `lead_attempt` counts are unchanged.
  - A second application → ALREADY_APPLIED.
  - The sixth attempt in 10 minutes → RATE_LIMITED.
  - The honeypot stores nothing and sends no email.
  - A failing mailer gives FAILED with the row kept.
- [x] 5.6 Add `(gg8)/gg8/membership/apply/page.tsx`. It gates with `requireGg8Member("/gg8/membership/apply")`, sets robots `noindex, nofollow`, and shows:
  - the account's name and email as text
  - the plan and price
  - a plain `<form method="post">` with position, company, phone, message, the honeypot and consent
  - the `?application=` outcome messages
  - an "already applied" state
  - a "not open yet" state when there's no GG8 database

  Verify with JavaScript disabled in e2e:
  - An anonymous visitor → `/login?next=/gg8/membership/apply`.
  - Registering from there lands on the apply page.
  - Posting the form → `?application=sent`, and the row exists in the GG8 database.
  - Posting again shows "already applied".
- [x] 5.7 Add `(gg8)/gg8/staff/page.tsx`. Signed out → `/login`. MEMBER → `/gg8`. STAFF, EDITOR, ADMIN and OWNER see a bare table of applications, newest first, with every field from the spec. It sets robots `noindex, nofollow`. Verify: e2e shows the application from 5.6 for STAFF, and a MEMBER is redirected to `/gg8`.
- [x] 5.8 Update the gate-coverage test to walk `(gg8)/gg8/`. Verify:
  - `/gg8` and `/gg8/membership` render for an anonymous visitor.
  - `apply` redirects to `/login?next=/gg8/membership/apply`.
  - `staff` redirects to `/login`.
  - The applications handler answers 401.
  - The test fails if the apply page's gate call is removed.

## 6. Static export, docs and final checks

- [x] 6.1 Update `.github/workflows/pages.yml`:
  - prune: `rm -rf "src/app/(ccg)/account" "src/app/(ccg)/admin" src/app/login src/app/api "src/app/(gg8)" tests`
  - swap paths: `src/app/(ccg)/layout.tsx`, `src/app/(ccg)/coach/page.tsx`

  Verify: run the prune steps plus `GITHUB_PAGES=1 pnpm exec next build` in a throwaway copy. It succeeds, `out/` has no `gg8`, and no HTML contains "GG8 TC" or "Grand Golf". If `global-not-found` breaks the export, delete it in the prune step, and verify again.
- [x] 6.2 Update `web/PRODUCT.md`:
  - GG8 TC is a separate section with its own layout and database.
  - The one priced plan, listed publicly, with applications by CCG account and no online payment.
  - The CCG "no prices" line, scoped to CCG pages.
  - `GG8_DATABASE_URL`.
  - The retired names.

  Verify: it reads consistently with the specs.
- [x] 6.3 On the NTFS copy, run `pnpm test` and `pnpm exec playwright test` (rebuild first, and clear `.next/cache/fetch-cache` if the data is stale). Verify: everything passes, including the existing CCG suites.
- [x] 6.4 On the NTFS copy, run `pnpm build` with `GG8_DATABASE_URL` pointed at the test GG8 database. Verify:
  - typecheck and build pass
  - the standalone server serves `/gg8` and `/gg8/membership` → 200 anonymously, and `/gg8/membership/apply` → 307 `/login?next=/gg8/membership/apply`
  - with `GG8_DATABASE_URL` unset, the build skips the GG8 migration, and apply shows "not open yet"
- [x] 6.5 Run `openspec validate separate-gg8-site-membership --strict`. Verify: no errors.
