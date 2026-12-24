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
- **C-Suite visitor and applicant:** anyone may read the C-Suite Business Coaching & Golf pages (`/c-suite`, `/c-suite/membership`). Signing up for the membership needs a CCG account, whatever its role; the section has no accounts of its own. Membership is for a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a general manager.

## Product Purpose

The public site for CK Coaching Group (CCG), a CEO coaching practice founded by CK Song, PhD. It states the philosophy, why a CEO needs a coach, the three programs, the coach, the team, the offices, and takes enquiries. Success is a qualified enquiry that the staff can answer within one business day.

## Positioning

"CEO Coaching: a tailor-made coaching program." The mark itself carries the offer: the outer C is CK Song, the inner C is Coaching, the center is Group. No other practice can truthfully claim that construction.

## Operating Context

- Head office (owner-confirmed 18 Oct 2026): The Prominence, Alam Sutera Marketing Office, Jl. Jalur Sutera Boulevard Kav. 28A, RT.002/RW.003, Panunggangan Tim., Kec. Pinang, Tangerang 15143, Floor 21A. Branch: Seoul (no street address).
- Leads are stored in Postgres; a notice email goes out through Resend. Staff reply by hand when the email status is PENDING or FAILED.
- Admin saves revalidate the public cache tag.

## Capabilities and Constraints

- Next.js 16.5, React 19, Prisma 7.10 pinned, Postgres. One app. Two root layouts: `src/app/(ccg)` for the CCG site and `src/app/(c-suite)` for the C-Suite section. The CCG site has one database (`DATABASE_URL`); the C-Suite section has its own (`C_SUITE_DATABASE_URL`, and `C_SUITE_DIRECT_URL` for migrations when set).
- Exactly three public programs in the catalog: Leadership Advisory, Group Coaching, Premium Coaching. Every other program path is a 404 (`/programs/internship` included). After them, `/` and `/programs` show two partner tiles that are not programs (`src/content/partner-programs.ts`): C-Suite Business Coaching & Golf (to `/c-suite`; no link in the static copy) and K-nity (to `https://k-nity.com`, in a new tab). Each tile is its partner's logo as a button, with no description.
- **Photographs:** the event photographs and team portraits the owner supplied in December 2026 are placed by `src/content/photos.ts`: each frame has one still place on the CCG pages, or opens from a living field, or is held back with its reason (`photos-held-back.json`); a golf frame has no still place on a CCG page. In the C-Suite section a frame may stand in more than one place as its own crop (`c-suite-views.json`), never twice on one page. Which photographs a section has is the owner's brief of 4 December 2026 (`photo-brief.json`): few per section, one of them staying as the background where there is only one, and the same photograph in every "Get in touch" panel. Golf frames belong to the C-Suite section; `/programs` shows no photograph below the partner tiles. The deck's own 45 images stay unplaced.
- **International photographs:** since 11 Dec 2026, CCG's own pages show none of the Seoul street photographs: the Contact and "Get in touch" photograph and the Values photograph are cropped clear of their Korean signs, and the night street in Philosophy's opening is replaced by a formal banquet. The owner chose each from a contact sheet. Since 16 Dec 2026 Values shows the "Money is Meaning" seminar photograph instead of its group photograph, the slide with Korean text has left "What the research says", and the `/locations` opening shows The Prominence, the building that houses the head office, instead of a Seoul tower. All are the site's own real photographs, except the photograph of The Prominence, which the owner supplied and confirmed for use.
- **Passage between pages:** since 11 Dec 2026, moving between public CCG pages, the page closes onto the CCG emblem's centre; the emblem waits with its two Cs turned apart and names the page being opened, then locks, as in the logo deck, and the page opens out of its centre. Sign-in, accounts, staff pages and the C-Suite section have no passage. With reduced motion it is a short dim.
- **Testimonials:** public only with a recorded approval (who, when, by which channel) in `src/content/testimonials.ts`; drafts are shown only to signed-in staff at `/admin/testimonials`. Until one is approved, Home shows one calm photograph in the testimonial place.
- **Team:** five people on `/team` and Home's team strip: CK Song, Erry Sunarli (GM Indonesia), Sandi Benedicta, JS OH and Draven Chen (Lead Developer). CK Song's title is Head of Coach (owner, 23 Dec 2026); Home's welcome note is still signed "CCG Founder", the deck's own words. Draven's row, the titles and Erry's and Sandi's descriptions come from migrations (`20261203000000_person_draven_chen`, `…010000_person_draven_title`, `…020000_person_erry_role`, `20261223000000_person_head_of_coach_and_erry_bio`, `20261223010000_person_sandi_bio`), so they reach Hostinger with the deploy.
- **The coach page:** `/coach` presents CK Song, then Erry Sunarli and Sandi Benedicta (Creation Director) in sections of their own, then the program benefits. Roles and descriptions are edited at `/admin`; taglines are in `src/content/deck-copy.ts`. Erry's facts come from his own site and claim no coaching credential, because it states none. Sandi's description holds only what was supplied, and no tagline; the photograph is a wider crop of the team portrait's, matched in size to the other two.
- `/contact`, `/login` and the C-Suite membership sign-up are real `<form>` posts that work with JavaScript off.
- No prices, checkout, internship, camp, university, or bank details anywhere in the app, the C-Suite section included. No page takes payment.
- Public registration (email, password, full name; always MEMBER). Every signed-in account changes its full name, password, and email at `/account`.
- A forgotten password is reset at `/forgot-password` with a 6-digit emailed code; an email change is confirmed with a code sent to the new address, and the old address is told. Codes are single use, expire in 15 minutes, and die after 5 wrong tries. A reset request never says whether an email has an account.
- Account email carries the CCG mark and blues (#030507, #1088f8, #3e9ff8, #70b8f8) and links to `PUBLIC_SITE_URL`, never the bind address.
- CK Virtual Lab (`../lab`) is served by this site at `/lab` with its own database (`LAB_DATABASE_URL`); the build copies it into the standalone output and migrates its database. The lab button posts to `/lab/launch`, which hands the lab a 60-second HMAC-signed assertion (account id, email, full name, role; no password) in the URL fragment. The lab admits only OWNER, STAFF, EDITOR and ADMIN who arrive that way. Google sign-in only when a client is configured.
- The C-Suite section (see below) is separate from the CCG site and is not a program. The three-program line above is unchanged.
- `G:` is exFAT; build and run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`.

## C-Suite Business Coaching & Golf

CCG's one-day executive program of business coaching and golf, as its own section. Content comes from two decks: the proposal deck (its wording leads) and the event deck as approved on 3 Dec 2026, which names the offer "Business Coaching + Golf"; where they differ, the page says "Coaching". The membership comes from the 27 Nov 2026 planning call and the owner's decisions of 3 Dec 2026. The marketing agent named in the decks is left off the site entirely; it only handles promotion. The section is served by this app but shares nothing visible with the CCG site except CCG's mark on its sign-in button.

- **One name:** "C-Suite Business Coaching & Golf" (site name, headings, titles, formal text), "C-Suite" (links and labels), "C-Suite Business Coaching & Golf Membership" (the membership). `src/lib/c-suite-brand.ts` is the only file under `src/` that spells them, apart from CCG's own tile and photo registry. The section's former names appear nowhere; `tests/unit/c-suite-brand.test.ts` reads every tracked file, with a short allowlist of applied migrations and history, each with its reason. Its former address redirects permanently to `/c-suite` (`next.config.mjs`).
- **No logo:** no crest, emblem, wordmark, lockup, poster or tab icon; the name is set as type. The one mark is CCG's own, on the "Sign in with your CCG account" button, because the account is CCG's.
- **Separate from CCG:** `src/app/(c-suite)` has its own root layout: no CCG navigation, footer, fonts, stylesheet or motion. The CCG site links to it once, from the "C-Suite Business Coaching & Golf" logo button after the programs on `/` and `/programs`; never from the nav, `/account` or the sign-in pages. An unknown `/c-suite/...` address gets the section's bare 404; any other unknown address gets CCG's 404.
- **Pages:** `/c-suite` (home: the gate, the club and its three pillars, the Jakarta course guide, why convene, the membership, the close), `/c-suite/program` (the eight-stop draft day, the masterclass, on the course, the guest experience), `/c-suite/about` (delivery by CCG, outcomes, the first event), `/c-suite/membership` and `/c-suite/sign-in`, all public. `/c-suite/membership/apply` needs a CCG account; `/c-suite/staff` (applications) and `/c-suite/staff/members` (memberships) need a staff role; all three, and `/c-suite/sign-in`, are `noindex`. Every page has the section's nav (Home, Program, About, Membership, Courses) and shows who is signed in. The GitHub Pages static copy leaves out the whole section.
- **Membership:** one membership, with **no price and no payment**. It is open to a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a general manager (GM), 48 places per session. People sign up with their CCG account; staff review every sign-up, and the site says "We review every application and will be in touch."
- **Applications:** stored only in the C-Suite database (`prisma-c-suite/`), with the account's id, name and email, position, company, phone and optional message. Consent, a spam trap, 5 submissions per account per 10 minutes (duplicates and invalid posts count), one open application per account, no applying while holding a membership that isn't cancelled, and a staff notice email. Reapplying is allowed after a decline or withdrawal. When the C-Suite database is not configured, can't be reached, or isn't on this build's migrations, the pages still render, signing up says "not open right now" (503 for endpoints), and the staff pages name the reason; CCG pages are never affected, and the build carries on with a warning. A build that finds only the former variable names warns once, naming `C_SUITE_DATABASE_URL`.
- **Signing in:** `/c-suite/sign-in` signs in a CCG account without leaving the section: its form posts to `/c-suite/session` (the CCG session service, the same `ccg_session` cookie), failures come back to it, and `/c-suite/sign-out` returns to `/c-suite`. Creating an account, resetting a password and Google sign-in use CCG's own pages and come back to the requested return page, else `/c-suite/membership/apply`. The apply, contact and staff pages send a signed-out visitor to `/c-suite/sign-in`. Sign-in honours `next` only when it is exactly `/c-suite/membership/apply` or `/c-suite/contact` (`src/lib/return-to.ts`); otherwise a C-Suite sign-in lands on `/c-suite/membership` and a CCG sign-in on the role home.
- **Enquiries:** `/c-suite/contact` (linked from every C-Suite footer) is a members-only enquiry form for any signed-in CCG account; it posts to `/c-suite/enquiries`. The sender's name and email come from the account. Enquiries go to CCG's lead table under the channel `C_SUITE` with the account's id, send the staff notice email, and are read on `/admin?channel=C_SUITE`; they do not need the section's own database. Enquiries from the earlier CCG-hosted form sit there too (converted by migration `20261203030000_c_suite_channel`).
- **Photographs:** real event photographs only: eleven golf and clubhouse frames from the supplied set, registered in `src/content/photos.ts` with `topic: "golf"` and never shown on a CCG page. Since 4 Dec 2026, Home's "Why convene this group?" and its row, and Program's opening and masterclass, show the owner's Korean course photographs, as crops that name no venue. Each crop has its own description. Every photograph except the membership listings dissolves into the page, and each Korean course view opens once from a golf shot (`DESIGN.md`, "C-Suite photographs"). The one generated image left is the gate in the home page's first screen, which the owner kept.
- **Passage between pages:** since 10 Dec 2026, moving between C-Suite pages, or arriving from CCG's C-Suite button, the page closes into a golf cup on a putting green whose flag names the page being opened, a putter strokes the ball into the cup (added the same day at the owner's request), and the next page opens out of the cup. It replaced the carved doors, which the owner's side (Erry) found too like a wedding invitation. The home hero, the phone menu and the sign-in page keep their carved screens (owner's answer). With reduced motion it is a short dim.
- **Course guide:** an illustrated, non-GPS map of golf courses in and around Jakarta (`src/content/c-suite-courses.ts`), with a card for each. It is a **guide to Jakarta golf, not a list of C-Suite venues**, and says so. A `shortlisted` flag stays false until the owner picks venues. Every fact has a source; **Matoa Nasional stays hidden** until the owner confirms it is open. A real club is shown only in a licensed photograph with credit (Jakarta Golf Club, Damai Indah PIK, Imperial Klub Golf, Rancamaya, Jababeka, from Wikimedia Commons); the others show an original illustration labelled "Illustration — no licensed photograph yet". Never a generated photo captioned as a real club.
- **Copy:** `src/content/c-suite-copy.ts`, from both decks with page references, in English; the agenda is labelled a draft in the decks' words. `src/content/c-suite-membership-copy.ts` holds the membership's lines, those not yet confirmed marked "owner to confirm". **Absent and not to be invented:** event date, venue or course, faculty, guests, sponsors, testimonials, any price.

## C-Suite membership lifecycle

- **Roles:** STAFF, EDITOR, ADMIN and OWNER read applications and memberships. Only ADMIN and OWNER accept, decline and cancel (`src/lib/c-suite-roles.ts`); every staff action checks this itself.
- **Applications:** SUBMITTED, then ACCEPTED or DECLINED by ADMIN/OWNER (with an optional note, who and when recorded), or WITHDRAWN by the applicant from the apply page. Of two decisions at once, one takes effect; the other answers 409. The applicant is emailed the decision (accept: "is accepted", and "We will be in touch with the next steps"; decline: a short neutral note), and the email status is recorded without undoing the decision.
- **Memberships:** accepting creates one; an account holds at most one that isn't cancelled. A membership is ACTIVE from its acceptance until ADMIN or OWNER cancels it, with an optional note; then the account may apply again. The apply page shows the account its own state ("You are a member, accepted on …").
- **Audit:** applying, withdrawing, accepting, declining, cancelling and each erasure write an append-only audit event (`c_suite_audit_event`) in the same transaction. No phone numbers or messages in it. Payment events recorded before the price was removed stay in it.
- **Retention:** phone and message on DECLINED or WITHDRAWN applications are erased 12 months after the decision (name, email, company, position, status and dates kept), on every visit to `/c-suite/staff` and on demand with `pnpm c-suite:retention`.
- **Deploying a schema change (Hostinger):** snapshot both Neon databases first; set `C_SUITE_DATABASE_URL` (and `C_SUITE_DIRECT_URL` if a direct URL is used) in Hostinger before the push, leaving any old variables in place; push `main-clean`, whose build migrates the CCG database, then the C-Suite one; smoke-test `/c-suite`, the redirect from the former address, the membership (no price), the apply form, the staff list, CCG's Programs tile and the staff enquiry filter; after a day without errors remove the old variables. Rolling back needs the previous commit **and** both snapshots restored together.

## Rate limits

One shared limiter (`src/lib/rate-limit.ts`, table `rate_limit_counter` in the CCG database) stores only salted hashes (`LEAD_IP_SALT` is the hashing salt), never a raw address or email. Refusals: 429 with `Retry-After` for JSON, a "too many attempts" message with the wait for forms. Old counts are pruned after twice the longest window.

| Action | Counted per | Window | Max | Counts |
|---|---|---|---|---|
| Password sign-in (`/login` and `/c-suite/sign-in` together) | email | 15 min | 5 | failures |
| Password sign-in | client address | 15 min | 20 | failures |
| Registration | client address | 60 min | 5 | every submission |
| Password-reset request | client address | 15 min | 5 | every submission |
| Password-reset request | email | 60 min | 3 | every submission |
| Password-reset code | client address | 15 min | 10 | wrong codes |
| Email change | account | 60 min | 5 | every submission |
| Google sign-in start | client address | 15 min | 30 | every start |
| Enquiry (CCG and C-Suite together) | client address | 10 min | 5 | every submission |
| C-Suite application | account | 10 min | 5 | every submission |
| C-Suite withdrawal | account | 10 min | 5 | every submission |

- A locked sign-in is refused before the password is checked, the same way whether or not the email has an account; success clears the email's count. Google sign-in and password reset stay available to a locked email. The per-code rules still apply on top (one code a minute, 5 tries, 15-minute expiry). A limited reset request shows the usual answer and sends nothing.
- `/register` still says when an email is already registered; its limit bounds misuse.
- **Client address:** the entry `TRUSTED_PROXY_HOPS` places from the right of `X-Forwarded-For` (default 1; 0 ignores forwarded headers), never the client's own leftmost claim. CK Virtual Lab receives the same address. **Hostinger value: not yet verified** — set `LOG_PROXY_SHAPE=1` once, read the `[proxy-shape]` line (entry count only), set `TRUSTED_PROXY_HOPS`, remove `LOG_PROXY_SHAPE`, and record the value here.

## Brand Commitments

- Name: CK Coaching Group. Short name: CCG.
- The mark is the assembled emblem on slide 2 of the logo deck: two blue C-strokes and a pale center disc, opening to the right, on black. Outer C `#1088f8`, center disc and wedge `#70b8f8`, inner C between the two.
- The deck's "Letter G" is the pale disc, never a G glyph. No K monogram, no letter inside the rings, no second CCG logo. The two partner wordmarks (C-Suite Business Coaching & Golf, K-nity) appear only inside their own Programs tile, as its logo button; never in the nav, footer or a heading.
- Fixed copy lives in `src/content/deck-copy.ts`. Words, fields, and controls do not change for visual reasons.
- Slides 3 and 4 of the logo deck are lorem ipsum and never appear.

## Evidence on Hand

- Logo deck pictures in `output/logo-source/` (image2 assembled mark, image3 to image8 the assembly steps, image9 the people icon).
- Meshy 3D emblem `Assets/Meshy_AI_CK_Logo_Emblem_1017052629_image-to-3d-texture_fbx/` with base color, metallic, roughness and normal maps. Shipped as `public/brand/ccg-emblem.glb`.
- Two cited stats (PwC 2024, Stanford and Miles) and seven CEO pressures, from the coaching deck, in the database.
- **Absent and not to be invented:** approved placement for the 45 photographs inside the coaching deck (`CLARIFY-002`; the event photographs and portraits the owner supplied in December 2026 are a different set and are placed in `src/content/photos.ts`), prices, client names, and any testimonial without a recorded approval (`src/content/testimonials.ts`).

## Product Principles

1. The deck is the authority. Its picture order and its sentences outrank taste.
2. Say less, exactly. Every line on the site is a line the owner wrote or approved.
3. Private by default: no tracking claims, no stored IP, no public admin label.
4. The site works without JavaScript; motion is an addition, never the path to content.

## Accessibility & Inclusion

Reduced motion shows the still emblem and the wordmark with no orbit, explode, or autoplay. Desktop and a 390px phone width both keep headlines readable and the enquiry form usable.
