## Why

The Business Training + Golf programme is being launched under its own name, **Grand Golf Business Training Club (GG8 TC)**. It needs to stand apart from the CCG coaching site rather than sit inside it as a CCG-branded members' room. The 27 Nov 2026 planning call (`Voice261127_161434_transcription_20261127_092355.txt`) also turns it into a paid community: a membership for CEOs, business owners and GMs, which the owner has set at **Rp 5.000.000 per month**. The site has to show that offer with its price and take applications. Accounts stay CCG accounts ("mengenai account apa-apa semuanya pakai CCG account").

## What Changes

- **BREAKING (for the `/gg8` section shipped in `add-gg8-training-club`):** remove every trace of GG8 from the CCG site:
  - the "GG8 TC" link in the CCG nav and on `/account`
  - the "Golden G8 Gate" line on CCG's sign-in and sign-up pages
  - the CCG-framed `/gg8` and `/gg8/contact` pages
  - the `/gg8/enquiries` handler, which writes into CCG's `lead` table

  GG8 enquiries already in CCG's database stay readable on `/admin`. No new ones are created there.
- Add a separate GG8 TC section, still in the same Next.js app and deploy at `/gg8/*`, but with **its own root layout**: bare semantic HTML, with no CCG nav, footer, logo, fonts, styles or motion, like the first version of this site. Moving to multiple root layouts means the CCG pages move into a `(ccg)` route group. Their URLs don't change.
- GG8 TC pages are **public**:
  - `/gg8` is the overview, using the deck copy kept from the previous change.
  - `/gg8/membership` is the membership listing.
- Add the membership listing. It shows one plan, **Grand Golf Business Training Club Membership (GG8 TC), Rp 5.000.000 per month**, with:
  - what's included
  - who's eligible: CEO, business owner or GM only
  - the seat limit per session
  - a plain statement that payment is arranged with GG8 TC after review, and that the site takes no payment
- Add membership applications at `/gg8/membership/apply`:
  - Applying needs a signed-in CCG account. A signed-out visitor goes to CCG's `/login`, then comes back to the apply page.
  - The applicant gives their position (CEO / Owner / GM), company and phone. Their name and email come from the account.
  - Protections: consent, spam trap, a per-account rate limit, one open application per account, and a staff notice email.
  - The form works with JavaScript off.
- Add **a separate GG8 database**, `GG8_DATABASE_URL`, with its own Prisma schema, client and migrations. Applications live only there, never in CCG's database. If it isn't configured, the listing still shows and applying says applications aren't open yet.
- Add a bare GG8 staff page, `/gg8/staff`. It lists applications, newest first, for CCG staff roles (STAFF, EDITOR, ADMIN, OWNER).
- Update the name registry so it leads with **"Grand Golf Business Training Club"**, with "GG8 TC" as the short name and "Grand Golf Business Training Club Membership" for the plan.
- The CCG site's "no prices" rule stays for CCG pages. Only the GG8 TC membership listing shows a price.
- The GitHub Pages static copy still leaves out all of GG8, which needs the server.
- Out of scope:
  - online or recurring payment
  - membership status, renewals or expiry
  - a yearly plan, or the transcript's other prices (Rp 5 jt per event, Rp 10 jt per year)
  - its own domain
  - any visual design

## Capabilities

### New Capabilities
- `gg8-site`: the GG8 TC section as a site separate from CCG. Covers the own root layout with no CCG chrome or links either way, the public overview, the names, the deck-only copy, and exclusion from the static export.
- `gg8-membership`: the Rp 5.000.000/month membership listing, signed-in application with CCG accounts, the separate GG8 database, application protections and notices, and the GG8 staff list.

### Modified Capabilities
- `gg8-training-club` (from `add-gg8-training-club`, archived first): all requirements are removed and replaced by `gg8-site` and `gg8-membership`. The members-only gate, the CCG-framed pages and the CCG nav and account entry points go away.
- `gg8-enquiry` (from `add-gg8-training-club`, archived first): the GG8 enquiry submission and form are removed. The channel marking and staff channel filter stay, for the GG8 rows already stored. The public CCG flow is unchanged.
- `public-account`: in "Who may hold an account", the only allowed return page becomes `/gg8/membership/apply`, replacing `/gg8` and `/gg8/contact`.

## Impact

- **Routes (`web/src/app/`):**
  - Every CCG page and its `layout.tsx` and `not-found.tsx` move into `(ccg)/`.
  - A new `(gg8)/gg8/` holds its own `layout.tsx`, `page.tsx`, `membership/page.tsx`, `membership/apply/page.tsx`, `membership/applications/route.ts` and `staff/page.tsx`.
  - A new `global-not-found.tsx` serves URLs that match no route.
  - `gg8/contact` and `gg8/enquiries` are deleted. Route handlers (`api`, `login`, `register`, `admin/*` posts and others) stay where they are.
- **Libraries:**
  - `gg8-brand.ts` gets the new names.
  - `gg8-access.ts` stays, gating the apply page.
  - `return-to.ts` gets the new allowlist.
  - `login-page.ts` and `register/route.ts` lose the gate line.
  - `SiteNav.tsx` and `account/page.tsx` lose the GG8 link.
  - New `gg8-db.ts`, `membership-service.ts` and `content/gg8-membership-copy.ts`.
  - `mailer.ts` gets a membership notice.
- **Database:** new `web/prisma-gg8/` (schema and migrations) and `web/prisma.gg8.config.ts`, with a client generated to `src/generated/gg8-prisma`. The env gets `GG8_DATABASE_URL` and `TEST_GG8_DATABASE_URL`. CCG's schema is unchanged: its `lead.channel` and `account_id` stay, for the old GG8 rows.
- **Build and deploy:**
  - `pnpm build` generates both clients, and migrates the GG8 database when `GG8_DATABASE_URL` is set.
  - `.github/workflows/pages.yml` gets its prune and path-swap paths updated for the `(ccg)` move, and still removes GG8.
  - Hostinger needs a new Neon database and the `GG8_DATABASE_URL` env var.
- **Docs:** `web/PRODUCT.md`, where GG8 becomes a separate section with one priced plan.
- **Assumptions and open questions for the owner** (each is recorded in design.md):
  - The membership inclusions come from the call and are marked for the owner to confirm. No dates, venue or guest names appear.
  - The older names are retired: "GG8 Training Club", "Go Go Training Club", "Golf Group 8 Training Club" and "Golden G8 Gate".
  - Partnership and sponsorship enquiries go to CCG's `/contact` until GG8 TC has its own contact form.
  - Public GG8 pages may be indexed by search engines. Apply and staff pages may not.
  - Whether SWA staff should get the membership notices.
