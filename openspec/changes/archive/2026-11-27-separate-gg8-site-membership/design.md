## Context

See proposal.md (Why) for the motivation and the specs for the behaviour contract.

What exists now, from `add-gg8-training-club` (shipped on `main-clean` as `b998376`):

**The current `/gg8` section**
- `/gg8` and `/gg8/contact` are server components under the CCG root layout `app/layout.tsx`. They get CCG's nav, footer, `site.css` and Ambient, and are wrapped in CCG's `PageFrame`.
- They gate with `requireGg8Member()` from `lib/gg8-access.ts`, which calls `currentAdmin()` and then `redirect()`. Next answers that redirect with 307.
- `/gg8/enquiries` writes CCG `lead` rows with channel GG8.

**Shared pieces**
- `lib/return-to.ts` allows `/gg8` and `/gg8/contact` as return pages. They reach the Google round trip through the `ccg_oidc` cookie's third part.
- `lib/gg8-brand.ts` is the single name registry; a unit test greps `src/` for name literals. `content/gg8-copy.ts` holds the deck copy.
- `SiteNav` gets a `gg8` prop from the root layout. `/account` links to `/gg8`. `login-page.ts` (`gg8Gate`) adds the "Golden G8 Gate" line.

**Databases**
- One Prisma schema (`prisma/schema.prisma`) and one client (`src/generated/prisma`), built through `lib/db.ts`. It uses the Neon adapter for `*.neon.tech` and node-postgres otherwise. Migrations are applied by `scripts/migrate.mjs` during `pnpm build`.
- CHECK constraints and partial indexes live in migration SQL, because Prisma's schema language can't express them.
- The app already reaches other databases (`LAB_DATABASE_URL`, `OFFICE_DATABASE_URL`), but only through separate Node servers with raw `pg`.

**Build and environment**
- The Prisma 7 CLI accepts `--config` and `--schema` on `generate` and `migrate deploy`, so a second schema can sit beside the first.
- In this Next version, a route group with its own `layout.tsx` can be a root layout. Multiple root layouts need the experimental `globalNotFound` flag and an `app/global-not-found.tsx` for unmatched URLs. Moving between root layouts is a full page load. See `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md` and `not-found.md`.
- The GitHub Pages workflow deletes `route.ts` files and named `src/app/*` folders. It rewrites asset paths in `src/app/layout.tsx` and `src/app/coach/page.tsx` by literal path.
- Tests and builds run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`, because `G:` is exFAT.

## Goals / Non-Goals

**Goals:**
- GG8 TC shares nothing visible with CCG (layout, chrome, CSS, links), but shares the process, the deploy, and the CCG account session.
- GG8 TC data lives only in its own database. Nothing GG8 TC writes ever reaches the CCG database.
- CCG URLs, look and behaviour are unchanged, apart from losing the GG8 links.
- One price constant, guarded by the database, so the listed price and the stored price can't drift apart.

**Non-Goals:**
- Visual design. GG8 TC is unstyled HTML, with no stylesheet at all.
- Payment, invoicing, membership status after SUBMITTED, renewals, a member directory.
- A GG8 TC domain or subdomain. A later change can add a host rewrite.
- Migrating or deleting the GG8 rows already in CCG's `lead` table.

## Decisions

### D1. Two root layouts through route groups
- `src/app/layout.tsx` and `src/app/not-found.tsx` move to `src/app/(ccg)/`.
- Every CCG folder that holds a `page.tsx` moves into `(ccg)/`, with any `route.ts` beside it: the home page, `philosophy`, `why`, `programs`, `coach`, `team`, `locations`, `contact`, `privacy`, `account`, `admin`.
- Folders that hold only route handlers stay at `src/app/`, since handlers don't render a layout: `api`, `login`, `register`, `forgot-password`, `reset-password`, `avatars`, `lab`, `office`.
- GG8 TC lives in `src/app/(gg8)/gg8/`, with its own root `layout.tsx`. That layout renders `<html lang="en"><body><main>`, imports no CSS, and sets the title template `%s | Grand Golf Business Training Club`.
- `next.config.mjs` gains `experimental.globalNotFound: true`, and there's a new `src/app/global-not-found.tsx`.
  - Most unmatched URLs are mistyped CCG addresses, including unknown program codes, since `programs/[code]` sets `dynamicParams = false`. So the global 404 renders CCG's own `(ccg)/not-found.tsx` inside CCG's root layout, and CCG's 404 looks exactly as before. (A bare global 404 was tried first: it stripped CCG's branding from every mistyped CCG URL.)
  - `(gg8)/gg8/[...missing]/page.tsx` calls `notFound()`, so every unmatched `/gg8/...` address gets `(gg8)/gg8/not-found.tsx`, GG8 TC's bare 404, and never CCG chrome.
- *Why:* this is the documented way to give one app two unrelated page shells. URLs don't change, because group names aren't path segments.
- *Rejected:*
  - Conditional chrome in one root layout. A layout doesn't know the path, and it would still load CCG's CSS.
  - A second app or process. You chose same app, and a second `listen()` is the Hostinger failure class from `d380727`.

### D2. GG8 TC's own database, through a second Prisma schema
- New `web/prisma-gg8/schema.prisma` and `web/prisma-gg8/migrations/`. Its generator outputs to `src/generated/gg8-prisma`.
- New `web/prisma.gg8.config.ts` reads `GG8_DIRECT_URL ?? GG8_DATABASE_URL`, with the same `-pooler` strip as `prisma.config.ts`.
- New `lib/gg8-db.ts` mirrors `lib/db.ts`: a Neon or pg adapter, one client per process on `globalThis.gg8Prisma`. `gg8Db()` returns `null` when `GG8_DATABASE_URL` is unset.
- `env.ts` gains optional `GG8_DATABASE_URL`, blank meaning unset, and refuses a value equal to `DATABASE_URL` or `LAB_DATABASE_URL`. Tests use `TEST_GG8_DATABASE_URL`, which must differ from both.
- `package.json` changes:
  - `build` adds `prisma generate --config prisma.gg8.config.ts` after the existing generate.
  - `build` adds `node scripts/migrate-gg8.mjs`, which runs `migrate deploy --config prisma.gg8.config.ts` only when `GG8_DATABASE_URL` is set and logs a skip otherwise.
  - New `db:gg8:migrate` script.
- Schema:

```sql
CREATE TABLE "membership_application" (
  "id" UUID PRIMARY KEY,
  "account_id" UUID NOT NULL,              -- CCG admin_user.id; no FK across databases
  "account_name" TEXT NOT NULL,            -- snapshot at application time
  "account_email" TEXT NOT NULL,
  "position" TEXT NOT NULL CHECK ("position" IN ('CEO','OWNER','GM')),
  "company" TEXT NOT NULL CHECK (char_length("company") BETWEEN 1 AND 200),
  "phone" TEXT NOT NULL CHECK (char_length("phone") BETWEEN 1 AND 40),
  "message" TEXT CHECK ("message" IS NULL OR char_length("message") <= 2000),
  "plan_code" TEXT NOT NULL,
  "price_idr" INTEGER NOT NULL,
  "consent_at" TIMESTAMP(3) NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK ("status" IN ('SUBMITTED')),
  "email_status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("email_status" IN ('PENDING','SENT','FAILED')),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "membership_plan_price" CHECK ("plan_code" = 'gg8-monthly' AND "price_idr" = 5000000)
);
CREATE UNIQUE INDEX "membership_application_one_open" ON "membership_application" ("account_id") WHERE "status" = 'SUBMITTED';
CREATE INDEX "membership_application_created_at_idx" ON "membership_application" ("created_at");
CREATE TABLE "membership_attempt" ("id" UUID PRIMARY KEY, "account_id" UUID NOT NULL, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "membership_attempt_account_id_created_at_idx" ON "membership_attempt" ("account_id", "created_at");
```

- *Why:* you chose a separate database. A second Prisma schema keeps the app's one data-access style (typed client, migrations, Neon adapter, SQL CHECKs) rather than adding raw `pg` beside Prisma.
- *Rejected:*
  - Tables in CCG's database. That contradicts your choice.
  - A separate Postgres schema inside CCG's database. Same instance, same credentials, so not separate.
  - Raw `pg` like the lab. That's a second style, with no migrations tooling here.

### D3. Accounts stay CCG accounts; the gate moves to the apply page
- Same app, so the same `ccg_session` cookie. `requireGg8Member(path)` stays as the one seam, now typed to the single return page.
- `/gg8` and `/gg8/membership` don't gate. `/gg8/membership/apply` gates. The applications handler checks `gg8MemberFromRequest` itself.
- `/gg8/staff` uses `currentAdmin()` plus `canReadLeads(role)`. A signed-out visitor gets `redirect("/login")`. A MEMBER gets `redirect("/gg8")`.
- `return-to.ts` changes to `RETURN_PAGES = ["/gg8/membership/apply"]`. The exact-match rule, the hidden field, register and login links, and the Google cookie's third part all stay. The old values `/gg8` and `/gg8/contact` now fall through to the role home.
- *Why:* this matches the transcript ("semua pakai CCG account") and needs no hand-off. The lab's signed assertion only exists because the lab is another origin.

### D4. Membership application service
- New `lib/membership-service.ts`, shaped like `lead-service.ts`:
  - It starts with a pure verdict, `judgeMembershipInput`: honeypot, then consent, then a zod schema. The schema covers `position` (CEO | OWNER | GM), `company` (trimmed, 1–200 characters), `phone` (trimmed, 1–40) and `message` (optional, up to 2000).
  - Then one GG8 transaction: insert a `membership_attempt`, count the account's attempts in the last 10 minutes (more than 5 means RATE_LIMITED), and insert the application with `plan_code` and `price_idr` from the plan constant.
  - A unique-violation (`P2002`) on `membership_application_one_open` maps to ALREADY_APPLIED.
  - The notice email goes out after the transaction, and its result is written to `email_status`.
- `content/gg8-membership-copy.ts` exports `GG8_PLAN = { code: "gg8-monthly", priceIdr: 5_000_000, priceLabel: "Rp 5.000.000 per month" }`. The service and the pages both read it, and the SQL CHECK pins the same pair.
- `mailer.ts` adds `sendMembershipNotice(application)`. Its subject is `${GG8_NAMES.membership}: <position>, <company>` and it goes to `LEAD_TO_EMAIL` with reply-to the applicant. The log mailer gets the same method, and test stub mailers add it.
- Handler: `(gg8)/gg8/membership/applications/route.ts`. Its order follows the old `/gg8/enquiries`:
  1. Same-origin check, else 403.
  2. No GG8 database: 503.
  3. No member: 401, or 303 to `/login?next=/gg8/membership/apply`.
  4. Parse the form or JSON, then `submit`.
  5. Answer 202 / 400 / 409 / 429 (with `Retry-After: 600`), or 303 to `/gg8/membership/apply?application=sent|<ERROR>`.

### D5. The apply form
- The apply page is a server-rendered plain `<form method="post" action="/gg8/membership/applications">`.
- It shows the account's name and email as text, the plan and price, a position `<select>`, company, phone, message, the honeypot and consent.
- No client component and no fetch enhancement. GG8 TC has no CSS or JavaScript budget, and `LeadForm` is CCG-styled.
- `?application=` maps to fixed messages, the same pattern as `/account`. If the account already has a SUBMITTED application, the page says so instead of showing the form.

### D6. What is removed from CCG
- Removed outright:
  - `app/gg8/contact` and `app/gg8/enquiries`.
  - `SiteNav`'s `gg8` prop and `navLinks()` GG8 entry, and the root layout's `gg8=` prop.
  - The `/account` GG8 link, `gg8Gate()`, and its use in login and register.
  - `submitGg8`, `judgeGg8Input`, `Gg8LeadInput`, `GG8_INTERESTS`, and the `LeadForm` `action` and `identity` props.
- Kept for the old rows: `lead.channel` and `account_id`, the CHECKs, `GG8_INTEREST_CODES`, `isGg8Interest`, the mailer's `channel`, and the `/admin` channel column and filter.
- The `LeadForm` props go because nothing uses them any more. The DB CHECK still names the GG8 codes, so the `publish-gate` list stays, and its comment says why.
- *Why:* "Remove all of it", while keeping existing data readable.

### D7. Names and copy
- `GG8_NAMES` becomes `{ short: "GG8 TC", full: "Grand Golf Business Training Club", membership: "Grand Golf Business Training Club Membership" }`.
- The grep test keeps its rule, that only the registry spells a name, and gains a second assertion: the retired names (`GG8 Training Club`, `Go Go Training Club`, `Golf Group 8 Training Club`, `Golf 8 (Business) Training Club`, `Golden G8 Gate`) appear nowhere under `src/`.
- `content/gg8-copy.ts` keeps the deck sections, moving the description to `GG8_NAMES.full`. `GG8_INTERESTS` is removed.
- `content/gg8-membership-copy.ts` holds the plan constant plus the listing copy taken from the 27 Nov call, each line marked "owner to confirm":
  - "A monthly session that combines business training, golf and networking."
  - "Open only to CEOs, business owners and GMs."
  - "Golf coaching on the day for members who do not play yet."
  - "Networking with fellow CEOs and owners, including members presenting their business."
  - "Limited to 48 places per session (12 flights of four)."
  - "Payment is arranged with GG8 TC after we review your application. This site takes no payment."
- Left out of the listing, because they aren't confirmed: venues (BSD), launch months, guests (named public figures), commissions, a yearly price, the per-event price, and the yearly-event top-up.
- A unit test asserts that the listing contains exactly one currency amount, `Rp 5.000.000`, and no dates, venues or person names.

### D8. Static export and indexing
- `pages.yml` "Keep the public pages" becomes:
  - `find src/app -name route.ts -delete`
  - `rm -rf "src/app/(ccg)/account" "src/app/(ccg)/admin" src/app/login src/app/api "src/app/(gg8)" tests`
- The Python swap list updates to `src/app/(ccg)/layout.tsx` and `src/app/(ccg)/coach/page.tsx`.
- `global-not-found.tsx` must export statically. If `output: "export"` rejects it, the workflow deletes it and the `(ccg)/not-found.tsx` path stays; a task verifies this.
- `/gg8` and `/gg8/membership` set no robots directive. `apply` and `staff` set `noindex, nofollow`.

## Risks / Trade-offs

- **[Risk] Moving ~11 CCG folders into `(ccg)/` breaks imports, tests (`@/app/admin/page`, `@/app/account/page`), the Pages swap paths, or `revalidatePath` calls.**
  - Mitigation: URLs are unchanged, so `revalidatePath` strings stay valid.
  - Test imports and `pages.yml` paths are updated in the same commit.
  - The full unit, DB and e2e suites, the Hostinger build, and the static build all run before pushing.
- **[Risk] `globalNotFound` is experimental in Next 16.4.**
  - Mitigation: one small file, covered by an e2e check that an unmatched URL is 404 with no GG8 or broken chrome. If it misbehaves, the fallback is a top-level layout-free `not-found` per group, as documented.
- **[Risk] Two Prisma clients in one process: build time, and generated output in `.gitignore`.**
  - Mitigation: `src/generated/` is already ignored.
  - Each client is lazily created once. Both are generated in `build` and in the DB test global setup.
- **[Risk] The GG8 database isn't provisioned on Hostinger at first deploy.**
  - Mitigation: the build skips the GG8 migration, the listing works, and apply says applications aren't open yet (spec). Adding `GG8_DATABASE_URL` and redeploying turns applications on.
- **[Risk] The account snapshot goes stale after a CCG name or email change.**
  - Accepted: it records who applied as they were. `account_id` links back.
- **[Trade-off] Rate limiting is per account, not per IP.** Every application needs sign-in, so the account is the natural key. Spam accounts are still bounded by registration.
- **[Trade-off] The listing copy comes from a planning call, not a final document.** Each line is marked for owner confirmation, and changing it later is a copy-only edit.

## Migration Plan

1. Archive `add-gg8-training-club` first, so its `gg8-training-club` and `gg8-enquiry` specs exist in `openspec/specs/` for this change's REMOVED and MODIFIED deltas.
2. Create a Neon database for GG8 TC, kept apart from CCG's and the lab's. Set `GG8_DATABASE_URL` on Hostinger, and `TEST_GG8_DATABASE_URL` locally.
3. Push to `main-clean`, the deploy branch. The Hostinger build migrates CCG (no change) and GG8 (new tables). Then deploy.
4. **Rollback:** redeploy the previous build. The GG8 database can stay; the old code never reads it. CCG's database is untouched by this change.

## Open Questions

- Final membership inclusions and wording. Copy-only, in `gg8-membership-copy.ts`.
- Whether SWA staff should get the membership notice, which would only add a mail recipient.
- Whether GG8 TC gets its own domain later. That's a host rewrite onto `/gg8`, with no change to these pages.
