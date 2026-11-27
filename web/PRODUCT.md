# Product

<!-- impeccable:product-schema 1 -->

> Authored from the CCG logo deck (`CCG Power Point Logo.pptx`), the coaching deck (`CK COACHING_2026.pptx`), `web/src/content/deck-copy.ts`, the seeded Postgres rows, and the live routes. Not written from a live interview: the owner's build prompt said "Do not interview again. The brief below is the interview." Every line below traces to one of those sources.

## Platform

web

## Users

- **Public visitor:** a CEO, C-suite leader, or business owner (Jakarta and Seoul) deciding whether to speak to CK Song about coaching. They read, then enquire through `/contact`.
- **Member:** a general visitor who registers at `/register` (or uses Google), signs in at `/login`, and lands on `/account`.
- **Staff:** STAFF, granted or cleared by ADMIN or OWNER at `/admin/users`. Lands on `/admin`, reads every enquiry, and opens CK Virtual Lab.
- **Admin:** ADMIN, granted or cleared only by OWNER at `/admin/users`. Includes staff access. Can grant or clear STAFF for members, but cannot change other admins or the owner.
- **Owner:** OWNER, the mailbox `draven.chen1st@gmail.com`. Lands on `/admin`, edits content, manages STAFF and ADMIN, and cannot be changed from the accounts page.
- **Staff editor:** EDITOR, granted only by `pnpm admin:create`. Lands on `/admin`, reads leads, edits program summaries and people, and opens CK Virtual Lab.
- **GG8 visitor and applicant:** anyone may read the Grand Golf Business Training Club pages (`/gg8`, `/gg8/membership`). Applying for the membership needs a CCG account, whatever its role; the GG8 section has no accounts of its own.

## Product Purpose

The public site for CK Coaching Group (CCG), a CEO coaching practice founded by CK Song, PhD. It states the philosophy, why a CEO needs a coach, the three programs, the coach, the team, the offices, and takes enquiries. Success is a qualified enquiry that the staff can answer within one business day.

## Positioning

"CEO Coaching: a tailor-made coaching program." The mark itself carries the offer: the outer C is CK Song, the inner C is Coaching, the center is Group. No other practice can truthfully claim that construction.

## Operating Context

- Head office (owner-confirmed 18 Oct 2026): The Prominence, Alam Sutera Marketing Office, Jl. Jalur Sutera Boulevard Kav. 28A, RT.002/RW.003, Panunggangan Tim., Kec. Pinang, Tangerang 15143, Floor 21A. Branch: Seoul (no street address).
- Leads are stored in Postgres; a notice email goes out through Resend. Staff reply by hand when the email status is PENDING or FAILED.
- Admin saves revalidate the public cache tag.

## Capabilities and Constraints

- Next.js 16.4, React 19, Prisma 7.10 pinned, Postgres. One app. Two root layouts: `src/app/(ccg)` for the CCG site and `src/app/(gg8)` for the GG8 section. The CCG site has one database (`DATABASE_URL`); the GG8 section has its own (`GG8_DATABASE_URL`).
- Exactly three public programs: Leadership Advisory, Group Coaching, Premium Coaching. Every other program path is a 404 (`/programs/internship` included).
- `/contact`, `/login` and the GG8 membership application are real `<form>` posts that work with JavaScript off.
- No prices, checkout, internship, camp, university, or bank details anywhere on the CCG site. The only price in the app is the GG8 membership's (below), and no page takes payment.
- Public registration (email, password, full name; always MEMBER). Every signed-in account changes its full name, password, and email at `/account`.
- A forgotten password is reset at `/forgot-password` with a 6-digit emailed code; an email change is confirmed with a code sent to the new address, and the old address is told. Codes are single use, expire in 15 minutes, and die after 5 wrong tries. A reset request never says whether an email has an account.
- Account email carries the CCG mark and blues (#030507, #1088f8, #3e9ff8, #70b8f8) and links to `PUBLIC_SITE_URL`, never the bind address.
- CK Virtual Lab (`../lab`) is served by this site at `/lab` with its own database (`LAB_DATABASE_URL`); the build copies it into the standalone output and migrates its database. The lab button posts to `/lab/launch`, which hands the lab a 60-second HMAC-signed assertion (account id, email, full name, role; no password) in the URL fragment. The lab admits only OWNER, STAFF, EDITOR and ADMIN who arrive that way. Google sign-in only when a client is configured.
- The GG8 section (see below) is separate from the CCG site and is not a program. The three-program line above is unchanged.
- `G:` is exFAT; build and run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`.

## Grand Golf Business Training Club (GG8 TC)

CCG's "Business Training + Golf" one-day executive program as its own section. Content comes from two decks: `GG8/GG8_Training_Club_Proposal.pptx` (the proposal; its wording leads) and `CCG_SWA_Business_Training_Golf_Event.pptx` (the first concept). The membership comes from the 27 Nov 2026 planning call. The magazine marketing agent named in those decks is left off the site entirely; it only handles promotion. The section is served by this app but shares nothing visible with the CCG site.

- **Separate from CCG:** `src/app/(gg8)` has its own root layout: no CCG navigation, footer, logo, fonts, stylesheet or motion, and titles end with "Grand Golf Business Training Club". Plain semantic HTML until the design pass. The CCG site has no link to it (nav, `/account`, sign-in pages). An unknown `/gg8/...` address gets the GG8 bare 404; any other unknown address gets CCG's 404.
- **Pages:** `/gg8` (home: the club, its three pillars, why convene, the closing line), `/gg8/program` (the eight-stop draft day, the masterclass, on the course, the guest experience), `/gg8/about` (the gold/white/green identity, the name lineup, delivery by CCG, outcomes, the first event), `/gg8/membership` (the plan) and `/gg8/sign-in`, all public. `/gg8/membership/apply` needs a CCG account and `/gg8/staff` a staff role; both are `noindex`, like `/gg8/sign-in`. Every GG8 page has a bare GG8 nav (Home, Program, About, Membership) and shows who is signed in. The GitHub Pages static copy leaves out the whole section.
- **Membership:** one plan, "Grand Golf Business Training Club Membership", **Rp 5.000.000 per month**, for a CEO, business owner or GM, 48 places per session. The site takes no payment: staff review each application and arrange payment by hand. No yearly plan or per-event price until the owner confirms one.
- **Applications:** stored only in the GG8 database (`prisma-gg8/`), with the account's id, name and email, position, company, phone, optional message, plan and price. Consent, a spam trap, 5 attempts per account per 10 minutes, one open application per account, and a staff notice email. Without `GG8_DATABASE_URL` the pages still render and applying says applications are not open yet.
- **Signing in:** `/gg8/sign-in` signs in a CCG account without leaving the GG8 section: its form posts to `/gg8/session` (the CCG session service, the same `ccg_session` cookie), failures come back to it, and `/gg8/sign-out` returns to `/gg8`. Creating an account, resetting a password and Google sign-in use CCG's own pages and come back to `/gg8/membership/apply`. The apply and staff pages send a signed-out visitor to `/gg8/sign-in`. Sign-in honours `next` only when it is exactly `/gg8/membership/apply` (`src/lib/return-to.ts`); otherwise a GG8 sign-in lands on `/gg8/membership` and a CCG sign-in on the role home.
- **Old GG8 enquiries:** GG8 enquiries sent from the earlier CCG-hosted form stay in CCG's lead table, readable on `/admin?channel=GG8`. Nothing creates new ones.
- **Names:** `src/lib/gg8-brand.ts` is the only place they are spelled, following the proposal deck's lineup: "Grand Golf Business Training Club" (launch name: site name, headings, titles), "GG8 TC" (links and labels), "GG8 Training Club" (short form), "Grand Golf Business Training Club Membership" (the plan), "Golden G8 (Gate) Training Club" (invitations and member access), "Grand Golf 8 Training Club" (alternate formal), "Go Go Training Club" (practice sessions and meetups), "Golf Group 8 Training Club" (peer group). GG also reads "Good Game".
- **Copy:** `src/content/gg8-copy.ts`, from both decks with slide references, English plus the first deck's Bahasa Indonesia lines; the agenda is labelled a draft in both decks' words. `src/content/gg8-membership-copy.ts` holds the plan and the listing lines marked "owner to confirm". **Absent and not to be invented:** event date, venue or course, faculty, guests, sponsors, testimonials, any other price.

## Brand Commitments

- Name: CK Coaching Group. Short name: CCG.
- The mark is the assembled emblem on slide 2 of the logo deck: two blue C-strokes and a pale center disc, opening to the right, on black. Outer C `#1088f8`, center disc and wedge `#70b8f8`, inner C between the two.
- The deck's "Letter G" is the pale disc, never a G glyph. No K monogram, no letter inside the rings, no second logo.
- Fixed copy lives in `src/content/deck-copy.ts`. Words, fields, and controls do not change for visual reasons.
- Slides 3 and 4 of the logo deck are lorem ipsum and never appear.

## Evidence on Hand

- Logo deck pictures in `output/logo-source/` (image2 assembled mark, image3 to image8 the assembly steps, image9 the people icon).
- Meshy 3D emblem `Assets/Meshy_AI_CK_Logo_Emblem_1017052629_image-to-3d-texture_fbx/` with base color, metallic, roughness and normal maps. Shipped as `public/brand/ccg-emblem.glb`.
- Two cited stats (PwC 2024, Stanford and Miles) and seven CEO pressures, from the coaching deck, in the database.
- **Absent and not to be invented:** approved placement for the 45 coaching-deck photographs (`CLARIFY-002`), Erry Sunarli's title, prices, testimonials, client names.

## Product Principles

1. The deck is the authority. Its picture order and its sentences outrank taste.
2. Say less, exactly. Every line on the site is a line the owner wrote or approved.
3. Private by default: no tracking claims, no stored IP, no public admin label.
4. The site works without JavaScript; motion is an addition, never the path to content.

## Accessibility & Inclusion

Reduced motion shows the still emblem and the wordmark with no orbit, explode, or autoplay. Desktop and a 390px phone width both keep headlines readable and the enquiry form usable.
