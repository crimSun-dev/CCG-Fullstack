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
- **GG8 member:** any signed-in CCG account, whatever its role (MEMBER, STAFF, EDITOR, ADMIN, OWNER). There is no separate GG8 membership, invite or approval. A GG8 member reads `/gg8` and sends enquiries from `/gg8/contact`.

## Product Purpose

The public site for CK Coaching Group (CCG), a CEO coaching practice founded by CK Song, PhD. It states the philosophy, why a CEO needs a coach, the three programs, the coach, the team, the offices, and takes enquiries. Success is a qualified enquiry that the staff can answer within one business day.

## Positioning

"CEO Coaching: a tailor-made coaching program." The mark itself carries the offer: the outer C is CK Song, the inner C is Coaching, the center is Group. No other practice can truthfully claim that construction.

## Operating Context

- Head office (owner-confirmed 18 Oct 2026): The Prominence, Alam Sutera Marketing Office, Jl. Jalur Sutera Boulevard Kav. 28A, RT.002/RW.003, Panunggangan Tim., Kec. Pinang, Tangerang 15143, Floor 21A. Branch: Seoul (no street address).
- Leads are stored in Postgres; a notice email goes out through Resend. Staff reply by hand when the email status is PENDING or FAILED.
- Admin saves revalidate the public cache tag.

## Capabilities and Constraints

- Next.js 16.4, React 19, Prisma 7.10 pinned, Postgres. One app, one database.
- Exactly three public programs: Leadership Advisory, Group Coaching, Premium Coaching. Every other program path is a 404 (`/programs/internship` included).
- `/contact`, `/gg8/contact` and `/login` are real `<form>` posts that work with JavaScript off.
- No prices, checkout, internship, camp, university, or bank details anywhere.
- Public registration (email, password, full name; always MEMBER). Every signed-in account changes its full name, password, and email at `/account`.
- A forgotten password is reset at `/forgot-password` with a 6-digit emailed code; an email change is confirmed with a code sent to the new address, and the old address is told. Codes are single use, expire in 15 minutes, and die after 5 wrong tries. A reset request never says whether an email has an account.
- Account email carries the CCG mark and blues (#030507, #1088f8, #3e9ff8, #70b8f8) and links to `PUBLIC_SITE_URL`, never the bind address.
- CK Virtual Lab (`../lab`) is served by this site at `/lab` with its own database (`LAB_DATABASE_URL`); the build copies it into the standalone output and migrates its database. The lab button posts to `/lab/launch`, which hands the lab a 60-second HMAC-signed assertion (account id, email, full name, role; no password) in the URL fragment. The lab admits only OWNER, STAFF, EDITOR and ADMIN who arrive that way. Google sign-in only when a client is configured.
- GG8 Training Club (see below) is a members-only section of this same app, not a program. The three-program line above is unchanged.
- `G:` is exFAT; build and run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`.

## GG8 Training Club

The members' room for the CCG × SWA "Business Training + Golf" one-day executive programme (`CCG_SWA_Business_Training_Golf_Event.pptx`).

- **Pages:** `/gg8` (overview) and `/gg8/contact` (enquiry). Unstyled semantic HTML until the design pass. Never indexed (`noindex, nofollow`), and the GitHub Pages static copy leaves out both pages and the nav link.
- **Gate:** every GG8 page checks the session itself (`src/lib/gg8-access.ts`, one rule: any signed-in account). A signed-out visitor is redirected (307) to `/login?next=<that page>`, sees the "Golden G8 Gate" line, and can sign in, register or use Google. The redirect carries no GG8 title or text.
- **Return-to allowlist:** sign-in, registration and Google sign-in honour `next` only when it is exactly `/gg8` or `/gg8/contact` (`src/lib/return-to.ts`). Any other value lands on the role home as before.
- **Enquiries:** a GG8 enquiry is a lead with channel GG8, linked to the sending account, with the account's own name and email. Interests: attend the event, partnership / sponsorship, general. Same consent, spam trap, per-IP rate limit (shared with `/contact`) and staff notice email; the subject names Golf Group 8 Training Club. The public `/contact` and `/api/v1/leads` are unchanged and refuse GG8 interests.
- **Staff view:** `/admin` shows each enquiry's channel (CCG or GG8) and filters with `?channel=CCG|GG8`. A MEMBER still reads no enquiries.
- **Names:** `src/lib/gg8-brand.ts` is the only place they are spelled: "GG8 TC" for nav and links, "GG8 Training Club" as the heading, "Go Go Training Club" as secondary text only, "Golf Group 8 Training Club" for formal text, "Golden G8 Gate" on the sign-in gate.
- **Copy:** `src/content/gg8-copy.ts`, verbatim from deck slides 2 to 9, English/Bahasa Indonesia as the deck has it. The agenda is labelled a draft. **Absent and not to be invented:** event date, venue or course, prices, faculty, sponsors, testimonials.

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
