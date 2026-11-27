> Run every test and build on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web` (`G:` is exFAT).
> Before writing pages, read `web/AGENTS.md` and the `node_modules/next/dist/docs/` guides for `redirect`, `cookies`, layouts and dynamic rendering.

## 1. Schema

- [x] 1.1 Add migration `web/prisma/migrations/20261127000000_gg8_channel/migration.sql`:
  - `lead.channel` (default `CCG`) and nullable `lead.account_id` (FK to `admin_user`, `ON DELETE SET NULL`)
  - `lead_channel` CHECK, the widened `lead_interest` CHECK, `lead_channel_interest` CHECK, and the `(channel, created_at)` index

  Verify: `prisma migrate dev` applies cleanly on a copy of the current DB, and existing rows read `channel = 'CCG'`.
- [x] 1.2 Update `web/prisma/schema.prisma`:
  - `Lead.channel`, `Lead.accountId`
  - `Lead.account` relation with `SetNull`
  - `AdminUser.leads`, `@@index([channel, createdAt])`

  Verify: `prisma generate` succeeds and `prisma migrate diff` against the migration reports no drift.
- [x] 1.3 Extend `web/tests/db/schema-constraints.test.ts`. Verify the DB rejects:
  - `channel=GG8, interest=general`
  - `channel=CCG, interest=gg8-event`
  - `channel=OTHER`

  It must accept `GG8/gg8-partnership`. Also verify deleting an account nulls `account_id`.

## 2. Core modules

- [x] 2.1 Add `web/src/lib/gg8-brand.ts` with the `GG8_NAMES` registry (short, full, tagline, formal, formalAlt, motif). Verify: a unit test asserts each value, and a grep test fails if any variant literal appears under `web/src/` outside this file.
- [x] 2.2 Add `GG8_INTEREST_CODES` and `isGg8Interest()` to `web/src/lib/publish-gate.ts`, with the "change both in one commit" comment pointing at the CHECK. Verify: `tests/unit/publish-gate.test.ts` covers the new list, and `PUBLIC_PROGRAM_CODES` is unchanged.
- [x] 2.3 Add `web/src/lib/return-to.ts` (`RETURN_PAGES`, `safeNext`, `landingFor`). Verify with new `tests/unit/return-to.test.ts`:
  - `/gg8` and `/gg8/contact` are accepted
  - These are rejected: `//evil.example`, `/\evil.example`, `https://evil.example/gg8`, `/gg8/../admin`, `/gg8?x=1`, `/GG8`, `%2Fgg8`, `/admin`, `""`, non-strings
- [x] 2.4 Add `web/src/lib/gg8-access.ts` (`canEnterGg8`, `requireGg8Member(path)`, `gg8MemberFromRequest`). Verify: a unit test shows `canEnterGg8` is true for OWNER/ADMIN/EDITOR/STAFF/MEMBER and false for null.

## 3. Sign-in return-to

- [x] 3.1 Update `web/src/lib/login-page.ts` and `web/src/app/login/route.ts`:
  - GET validates `?next`, renders a hidden `next` input, and adds `?next` to the register and Google links. A signed-in GET redirects to `landingFor`.
  - POST success redirects to `landingFor`. A 401 re-render keeps the hidden input.

  Verify: route tests show login with `next=/gg8` → 303 `/gg8`, `next=//evil.example` → role home, and a failed login re-renders with `next` preserved.
- [x] 3.2 Update `web/src/app/register/route.ts` the same way, including error re-renders and the "Already registered? Sign in" link. Verify: a db/route test shows registering with `next=/gg8/contact` creates a MEMBER, sets the cookie and redirects with 303 to `/gg8/contact`.
- [x] 3.3 Update `web/src/app/login/google/route.ts`, which writes `${state}.${nonce}.${next ?? ""}`, and `callback/route.ts`, which splits it, re-validates and uses `landingFor`. Verify: `tests/db/google-sign-in.test.ts` (with `google-fake.ts`) shows a round trip with `next=/gg8` lands on `/gg8`, a tampered cookie `next=/admin` lands on role home, and the old two-part cookie still works.
- [x] 3.4 Verify every new redirect uses `seeOther()`. A test with a `0.0.0.0` bind host asserts the `Location` uses `PUBLIC_SITE_URL`.

## 4. GG8 enquiries

- [x] 4.1 Add `judgeGg8Input` and `submitGg8(input, meta, account)` to `web/src/lib/lead-service.ts`:
  - name and email come from the account
  - store `channel: "GG8"` and `accountId`
  - share the `LeadAttempt` window

  Leave `submit()` behaviour unchanged. Verify: `tests/unit/lead-input.test.ts` covers the GG8 verdicts (honeypot, no consent, invalid interest, submitted name/email ignored).
- [x] 4.2 Add `channel` to `LeadNotice` in `web/src/lib/mailer.ts`, with the GG8 subject `GG8 enquiry (Golf Group 8 Training Club): <interest>`. Verify: `tests/unit/mailer.test.ts` shows the GG8 and CCG subjects, and CCG is unchanged.
- [x] 4.3 Add `web/src/app/gg8/enquiries/route.ts`:
  - same-origin → 403
  - no member → 401 JSON, or 303 to `/login?next=/gg8/contact` for a form post
  - JSON 202/400/429 (with `Retry-After`)
  - form post → 303 `/gg8/contact?lead=…`

  Verify: route tests for each branch.
- [x] 4.4 Extend `tests/db/lead-service.test.ts`. Verify:
  - a GG8 enquiry is stored with channel, account link and the account's name/email
  - an anonymous request stores nothing
  - the rate limit counts CCG + GG8 together
  - the public `submit()` rejects `gg8-event` and stores CCG enquiries with channel CCG and no account

## 5. GG8 pages (unstyled semantic HTML)

- [x] 5.1 Add `web/src/content/gg8-copy.ts`, transcribed verbatim from `CCG_SWA_Business_Training_Golf_Event.pptx` slides 2–11:
  - pillars, why-this-event, training steps and themes, golf format, partnership roles
  - the agenda with its draft caveat

  Names come from `GG8_NAMES`. Verify: a unit test asserts the agenda runs 07:00 → 17:30 with the draft label, and the copy contains no currency, date, venue or person names.
- [x] 5.2 Add `web/src/app/gg8/layout.tsx`, which sets robots `noindex, nofollow` and does not gate (D2). Then add `web/src/app/gg8/page.tsx`, which calls `requireGg8Member("/gg8")`, uses `gg8Metadata()` in `generateMetadata`, and renders an `<h1>` with `GG8_NAMES.full`, the tagline as a `<p>`, the copy sections, and a link to `/gg8/contact`. Verify: e2e shows anonymous → 307 `/login?next=/gg8` with no GG8 text in the body, anonymous `/gg8/contact` → 307 `/login?next=/gg8/contact`, and a signed-in MEMBER → 200 with the `<h1>` "GG8 Training Club" and the robots meta.
- [x] 5.3 Add `action` and `identity` props to `web/src/components/LeadForm.tsx`. The defaults keep `/contact` identical. Verify: existing `tests/e2e/leads.spec.ts` still passes.
- [x] 5.4 Add `web/src/app/gg8/contact/page.tsx`, which calls `requireGg8Member("/gg8/contact")` and renders `LeadForm` with `action="/gg8/enquiries"`, the account identity, the three GG8 interests, and the `?lead=` outcome. Verify: e2e with JavaScript disabled shows that posting the form redirects to `/gg8/contact?lead=sent` and the enquiry appears for staff.
- [x] 5.5 Add a gate-coverage test that walks every `page.tsx`/`route.ts` under `web/src/app/gg8/` and asserts anonymous pages redirect to `/login?next=<own path>` (307 at runtime) with no GG8 metadata, and handlers get 401. Verify: the test fails if a gate call is removed from any GG8 page.

## 6. Entry points and staff view

- [x] 6.1 Add an optional `gg8` prop to `web/src/components/SiteNav.tsx` that appends a `GG8_NAMES.short` → `/gg8` link. Have `web/src/app/layout.tsx` pass `gg8={process.env.GITHUB_PAGES !== "1"}`. Verify: e2e shows the server app nav has "GG8 TC", and a unit/render test with the flag off shows no link.
- [x] 6.2 Add a `GG8_NAMES.short` → `/gg8` link on `web/src/app/account/page.tsx`. Verify: a signed-in MEMBER sees it.
- [x] 6.3 Update `web/src/app/admin/page.tsx` to add a Channel column and a `?channel=CCG|GG8` filter applied to both the `findMany` and the count. Verify:
  - `tests/unit/staff-views.test.ts` or e2e shows STAFF filtering to GG8 sees only GG8 enquiries
  - a MEMBER is still redirected to `/account`

## 7. Static export and docs

- [x] 7.1 Add `src/app/gg8` to the `rm -rf` line of the "Keep the public pages" step in `.github/workflows/pages.yml`. Verify: running the prune steps locally plus `GITHUB_PAGES=1 pnpm exec next build` succeeds, the `out/` folder has no `gg8` path, and no HTML contains "GG8 TC".
- [x] 7.2 Update `web/PRODUCT.md`:
  - Users: GG8 member = any signed-in account
  - Capabilities: the GG8 section, the gate, the return-to allowlist, GG8 enquiries, channel filtering
  - Keep the three-program line unchanged

  Verify: the file reads consistently with the specs.

## 8. Final verification

- [x] 8.1 On the NTFS copy, run `pnpm test` (unit + db) and `pnpm exec playwright test`. Verify: all green, including the existing `/contact`, `/api/v1/leads`, login, register, Google, staff-role and lab suites.
- [x] 8.2 On the NTFS copy, run `pnpm build` for the Hostinger standalone build. Verify: typecheck and build pass (the `540fca6` lesson), and the standalone server starts and serves `/gg8` → 307 `/login?next=/gg8` for an anonymous curl.
- [x] 8.3 Run `openspec validate add-gg8-training-club --strict`. Verify: no errors.
