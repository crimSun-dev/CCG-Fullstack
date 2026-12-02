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

- **Separate from CCG:** `src/app/(gg8)` has its own root layout: no CCG navigation, footer, logo, fonts, stylesheet or motion, and titles end with "Grand Golf Business Training Club". Plain semantic HTML until the design pass. The CCG site links to it once, from the "C-Suite Business Coaching & Golf" logo button after the programs on `/` and `/programs`; never from the nav, `/account` or the sign-in pages. An unknown `/gg8/...` address gets the GG8 bare 404; any other unknown address gets CCG's 404.
- **Pages:** `/gg8` (home: the club, its three pillars, why convene, the closing line), `/gg8/program` (the eight-stop draft day, the masterclass, on the course, the guest experience), `/gg8/about` (the gold/white/green identity, the name lineup, delivery by CCG, outcomes, the first event), `/gg8/membership` (the plan) and `/gg8/sign-in`, all public. `/gg8/membership/apply` needs a CCG account; `/gg8/staff` (applications) and `/gg8/staff/members` (memberships and payments) need a staff role; all three, and `/gg8/sign-in`, are `noindex`. Every GG8 page has a bare GG8 nav (Home, Program, About, Membership) and shows who is signed in. The GitHub Pages static copy leaves out the whole section.
- **Membership:** one plan, "Grand Golf Business Training Club Membership", **Rp 5.000.000 per month**, for a CEO, business owner or GM, 48 places per session. The site takes no payment: staff review each application and arrange payment by hand. No yearly plan or per-event price until the owner confirms one.
- **Applications:** stored only in the GG8 database (`prisma-gg8/`), with the account's id, name and email, position, company, phone, optional message, and the plan and price shown. Consent, a spam trap, 5 submissions per account per 10 minutes (duplicates and invalid posts count), one open application per account, no applying while holding a membership that isn't cancelled, and a staff notice email. Reapplying is allowed after a decline or withdrawal. When the GG8 database is not configured, can't be reached, or isn't on this build's migrations, the GG8 pages still render, applying says "not open right now" (503 for endpoints), and the staff pages name the reason; CCG pages are never affected, and the build carries on with a warning.
- **Signing in:** `/gg8/sign-in` signs in a CCG account without leaving the GG8 section: its form posts to `/gg8/session` (the CCG session service, the same `ccg_session` cookie), failures come back to it, and `/gg8/sign-out` returns to `/gg8`. Creating an account, resetting a password and Google sign-in use CCG's own pages and come back to `/gg8/membership/apply`. The apply and staff pages send a signed-out visitor to `/gg8/sign-in`. Sign-in honours `next` only when it is exactly `/gg8/membership/apply` (`src/lib/return-to.ts`); otherwise a GG8 sign-in lands on `/gg8/membership` and a CCG sign-in on the role home.
- **Old GG8 enquiries:** GG8 enquiries sent from the earlier CCG-hosted form stay in CCG's lead table, readable on `/admin?channel=GG8`. Nothing creates new ones.
- **Names:** `src/lib/gg8-brand.ts` is the only place they are spelled, following the proposal deck's lineup: "Grand Golf Business Training Club" (launch name: site name, headings, titles), "GG8 TC" (links and labels), "GG8 Training Club" (short form), "Grand Golf Business Training Club Membership" (the plan), "Golden G8 (Gate) Training Club" (invitations and member access), "Grand Golf 8 Training Club" (alternate formal), "Go Go Training Club" (practice sessions and meetups), "Golf Group 8 Training Club" (peer group). GG also reads "Good Game".
- **Course atlas (planned, owner-confirmed 28 Nov 2026):** an illustrated, non-GPS map of the major golf courses in and around Jakarta, with a card and an image for each course. It is a **guide to Jakarta golf, not a list of GG8 TC venues**, and says so. A `shortlisted` flag stays false until the owner picks venues. Data lives outside `gg8-copy.ts` (whose test bans venue names) in its own content module, with sources for every fact. 15 courses researched; **Matoa Nasional stays hidden** until the owner confirms it is open (OpenStreetMap labels it a former course). A real club is shown only in a licensed photograph with credit; the 5 with free Wikimedia Commons photos (Jakarta Golf Club, Damai Indah PIK, Imperial Klub Golf, Rancamaya, Jababeka) use them, and the other 9 show an original illustration labelled "Illustration — no licensed photograph yet" until real photos are supplied. Never a generated photo captioned as a real club. Research and sources: `../CRIMSUN_POOL/IMPECCABLE_SCROLLCRAFT_PROMPT_GG8_FRONTEND.md` §8.
- **Brand assets and references (GG8):** the crest (gold ring with a nested G, two silver balls forming the 8, a silver driver, a jade inverted tee and swing arc): `GG8/Crisp GG8 Golf Logo Cutout.png` (transparent), glow studies in `../GG8/`, and the GG8 × CK Coaching Group lockups (dark and light). The deck's three colors and meanings: gold = legacy, white = precision, green = growth. Eleven deck images in `../GG8/GG8_images/GG8_01…11` are AI-rendered mockups of the format (poster, signage, cards, kit, carts, lunch, fairway, the Golden G8 doors, masterclass); several carry baked-in titles, and none may be captioned as a real event, person or venue. The owner made **Dynasty 8 Executive Realty (GTA Online)** a binding interaction reference: splash "enter" gate, listing cards with a price band, listing-beside-map, area tabs, pin clusters. Its marks, map art and tone are not to be copied.
- **Copy:** `src/content/gg8-copy.ts`, from both decks with slide references, English plus the first deck's Bahasa Indonesia lines; the agenda is labelled a draft in both decks' words. `src/content/gg8-membership-copy.ts` holds the plan and the listing lines marked "owner to confirm". **Absent and not to be invented:** event date, venue or course, faculty, guests, sponsors, testimonials, any other price.

## GG8 membership lifecycle

- **Roles:** STAFF, EDITOR, ADMIN and OWNER read applications and memberships. Only ADMIN and OWNER accept or decline, record payments and cancel (`src/lib/gg8-roles.ts`); every staff action checks this itself.
- **Applications:** SUBMITTED, then ACCEPTED or DECLINED by ADMIN/OWNER (with an optional note, who and when recorded), or WITHDRAWN by the applicant from the apply page. Of two decisions at once, one takes effect; the other answers 409. The applicant is emailed the decision (accept: payment will be arranged; decline: a short neutral note; copy owner-to-confirm), and the email status is recorded without undoing the decision.
- **Memberships:** accepting creates one, at the application's plan and price; an account holds at most one that isn't cancelled. Payments are taken outside the site and recorded by hand: 1–12 whole months, the date paid and a receipt or invoice reference; amount = months × plan price. "Paid through" advances in Asia/Jakarta calendar months: a first payment or one after a lapse covers the month it was paid in onward; a payment while paid up extends from the current paid-through date. No online payment, no bank details.
- **States (derived from the dates, never stored):** PENDING_PAYMENT (no payment yet), ACTIVE (paid through today or later, Jakarta), LAPSED (paid-through date passed), CANCELLED. The apply page shows the account its own state.
- **Prices:** plans are append-only (`membership_plan`); a new price is a new plan, and stored applications and memberships keep the price they were shown.
- **Audit:** applying, withdrawing, accepting, declining, each payment, cancelling and each erasure write an append-only audit event in the same transaction. No phone numbers or messages in it.
- **Retention:** phone and message on DECLINED or WITHDRAWN applications are erased 12 months after the decision (name, email, company, position, plan, price, status and dates kept), on every visit to `/gg8/staff` and on demand with `pnpm gg8:retention`.

## Rate limits

One shared limiter (`src/lib/rate-limit.ts`, table `rate_limit_counter` in the CCG database) stores only salted hashes (`LEAD_IP_SALT` is the hashing salt), never a raw address or email. Refusals: 429 with `Retry-After` for JSON, a "too many attempts" message with the wait for forms. Old counts are pruned after twice the longest window.

| Action | Counted per | Window | Max | Counts |
|---|---|---|---|---|
| Password sign-in (`/login` and `/gg8/sign-in` together) | email | 15 min | 5 | failures |
| Password sign-in | client address | 15 min | 20 | failures |
| Registration | client address | 60 min | 5 | every submission |
| Password-reset request | client address | 15 min | 5 | every submission |
| Password-reset request | email | 60 min | 3 | every submission |
| Password-reset code | client address | 15 min | 10 | wrong codes |
| Email change | account | 60 min | 5 | every submission |
| Google sign-in start | client address | 15 min | 30 | every start |
| CCG enquiry | client address | 10 min | 5 | every submission |
| GG8 application | account | 10 min | 5 | every submission |
| GG8 withdrawal | account | 10 min | 5 | every submission |

- A locked sign-in is refused before the password is checked, the same way whether or not the email has an account; success clears the email's count. Google sign-in and password reset stay available to a locked email. The per-code rules still apply on top (one code a minute, 5 tries, 15-minute expiry). A limited reset request shows the usual answer and sends nothing.
- `/register` still says when an email is already registered; its limit bounds misuse.
- **Client address:** the entry `TRUSTED_PROXY_HOPS` places from the right of `X-Forwarded-For` (default 1; 0 ignores forwarded headers), never the client's own leftmost claim. CK Virtual Lab receives the same address. **Hostinger value: not yet verified** — set `LOG_PROXY_SHAPE=1` once, read the `[proxy-shape]` line (entry count only), set `TRUSTED_PROXY_HOPS`, remove `LOG_PROXY_SHAPE`, and record the value here.

## Brand Commitments

- Name: CK Coaching Group. Short name: CCG.
- The mark is the assembled emblem on slide 2 of the logo deck: two blue C-strokes and a pale center disc, opening to the right, on black. Outer C `#1088f8`, center disc and wedge `#70b8f8`, inner C between the two.
- The deck's "Letter G" is the pale disc, never a G glyph. No K monogram, no letter inside the rings, no second CCG logo. The two partner wordmarks appear only on their own logo buttons.
- Fixed copy lives in `src/content/deck-copy.ts`. Words, fields, and controls do not change for visual reasons.
- Slides 3 and 4 of the logo deck are lorem ipsum and never appear.

## Evidence on Hand

- Logo deck pictures in `output/logo-source/` (image2 assembled mark, image3 to image8 the assembly steps, image9 the people icon).
- Meshy 3D emblem `Assets/Meshy_AI_CK_Logo_Emblem_1017052629_image-to-3d-texture_fbx/` with base color, metallic, roughness and normal maps. Shipped as `public/brand/ccg-emblem.glb`.
- Two cited stats (PwC 2024, Stanford and Miles) and seven CEO pressures, from the coaching deck, in the database.
- **Absent and not to be invented:** approved placement for the 45 photographs inside the coaching deck (`CLARIFY-002`; the event photographs and portraits the owner supplied in December 2026 are a different set and are placed in `src/content/photos.ts`), Erry Sunarli's title, prices, client names, and any testimonial without a recorded approval (`src/content/testimonials.ts`).

## Product Principles

1. The deck is the authority. Its picture order and its sentences outrank taste.
2. Say less, exactly. Every line on the site is a line the owner wrote or approved.
3. Private by default: no tracking claims, no stored IP, no public admin label.
4. The site works without JavaScript; motion is an addition, never the path to content.

## Accessibility & Inclusion

Reduced motion shows the still emblem and the wordmark with no orbit, explode, or autoplay. Desktop and a 390px phone width both keep headlines readable and the enquiry form usable.
