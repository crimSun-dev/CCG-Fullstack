## Why

The golf section is still the "Grand Golf Business Training Club" (GG8 TC): its own name lineup, a crest, a monthly price, ten generated deck images and a poster with the crest baked in. The CCG Programs section already presents the same offer as "C-Suite Business Coaching & Golf", and the owner has real C-Suite event photographs. Erry has asked to launch on the name alone: no logos for now. Two names for one offer is confusing, the generated images read as placeholders beside real photographs, and CCG's own `/programs` page carries nineteen golf frames that belong with the golf offer, not the coaching programs.

## What Changes

- **One name.** Every visible "Grand Golf Business Training Club", "GG8 TC", "GG8 Training Club" and the three alternate readings ("Golden G8 (Gate)", "Grand Golf 8", "Go Go", "Golf Group 8") become **C-Suite Business Coaching & Golf** (short: **C-Suite**). The About sections that exist only to explain the GG8 wordplay and the crest (the name lineup, "Good Game", and the gold/white/green identity) are removed. Other copy keeps its wording; only the names change.
- **Deck copy follows the approved deck.** The owner supplied the approved event deck (`CCG_SWA_Business_Training_Golf_Event OKE(2)_261203_034423.pdf`, 3 Dec 2026), which renames the event from "Business Training + Golf" to "Business Coaching + Golf". Every line of page copy that came from the earlier event deck is checked against it and brought into line ("Deck update" below).
- **Rename throughout.** The section moves from `/gg8` to `/c-suite`, and code, files, styles, scripts, env vars, database object names, tests, workflow and docs follow. `/gg8` and everything under it redirects permanently to the new path.
- **No pricing.** Rp 5.000.000 per month, "per month" figures, the price plaque on Home, the price stored on applications and memberships, the hand-recorded payments and the paid-through states all go. People sign up with their CCG account; every application is still reviewed by staff.
- **No Grand Golf logos.** The crest (flat and 3D), emblem, wordmark, lockup, the favicon and every poster with a baked-in crest or title are removed, together with the spinning-crest scenes. The pages carry the name as type.
- **Real photographs instead of generated ones.** The ten generated deck images give way to frames from the supplied C-Suite event set. The 19 golf and clubhouse frames on CCG's `/programs` page move to the C-Suite pages (each frame still sits in exactly one place on the whole site).
- **CCG side.** The Programs tile keeps its label and logo and now links to `/c-suite`; `/programs` loses its golf strips; the staff enquiry channel and interest codes rename with a CCG-database migration.
- **BREAKING (URLs)** `/gg8*` → `/c-suite*` (redirected). **BREAKING (config)** `GG8_DATABASE_URL`, `GG8_DIRECT_URL` and `TEST_GG8_DATABASE_URL` become `C_SUITE_*`; Hostinger needs the new variable set before the deploy. **BREAKING (data)** one forward-only migration drops the price, the plans table and the payments table from the C-Suite database; a read-only count of live rows comes first (see design D5).
- **BREAKING (spec)** the capabilities `gg8-site`, `gg8-membership`, `gg8-enquiry` and, once archived, `gg8-membership-lifecycle` and `gg8-membership-pricing` are retired in favour of `c-suite-*` capabilities. `gg8-membership-pricing` is not replaced: there is no price to keep.

## Capabilities

### New Capabilities
- `c-suite-site`: the C-Suite section's standalone pages, its one name, no logos, no price, real event photographs only, its sign-in, redirects from the old paths, static-copy exclusion and the existing layout guarantees (pillars never clipped, header fits).
- `c-suite-membership`: signing up with a CCG account, review, decision, withdrawal, the live membership (active or cancelled), the audit trail, retention, and the rule that no price or payment exists anywhere.
- `c-suite-enquiry`: the retired-form enquiries staff can still read, by channel and interest, under the C-Suite names.

### Modified Capabilities
- `public-account`: the one allowed sign-in return page becomes `/c-suite/membership/apply`; the old paths are ignored.
- `ccg-public-site` (from `update-ccg-site-photos-testimonials-programs`): the C-Suite tile links to `/c-suite`, carries no GG8 wording, and the Pages copy has no `/c-suite` link; new requirement that CCG's Programs pages show no golf frames.
- `hostinger-runtime` and `request-rate-limits` (both from `rate-limits-and-gg8-membership-lifecycle`): names and paths, nothing else.
- `gg8-site`, `gg8-membership`, `gg8-enquiry`, `gg8-membership-lifecycle`, `gg8-membership-pricing`: every requirement removed (see Retired capabilities in the specs).

## Deck update (3 Dec 2026)

The golf section's copy was drawn from two decks: the GG8 Training Club proposal (kept as is) and the first "Business Training + Golf" event deck. The owner's approved deck replaces the second. Compared page by page (its picture layer, not only its text layer, since the two differ), the changes that reach the site are:

| Earlier event deck | Approved deck | On the site |
|---|---|---|
| Cover "Business Training + Golf", repeated on the hero line, the page footer and the page description | Cover "Business Coaching + Golf", and a new first page "C-Suite Business Coaching & Golf" | The name now carries it. Hero, footer and description name the offer once, as "C-Suite Business Coaching & Golf"; none says "Business Training + Golf" |
| Slide titled "Business Training" (the masterclass focus line came from it) | "Business Coaching" | The masterclass section keeps its heading and wording; no heading says "Training" |
| Footers and closing slide "Business Training & Golf" | "Business Coaching & Golf" | Not shown today; comments and tests cite the new wording |
| Indonesian lines on three slides (the club lead, the value lead and its four items, the draft-agenda note) | English only: the same places carry English lines that say what the Indonesian ones said and match wording already on the pages | The seven Indonesian lines go; nothing replaces them |
| Golf slide: "Team format", "Course", "Clubhouse (relaxed dialogue and follow-up)" | Page 2 (a picture summary) shows "Business Coach", with no text, in the third place; page 8 (the detail) still says "Clubhouse" | The three moments follow page 8, the one that carries words |
| Agenda 08:00 "Business Training / Masterclass"; the touchpoint "Training materials"; the measure "Training interaction / feedback" | Unchanged | Unchanged, as the deck words them: the agenda stop, the touchpoint and the Engagement outcome ("Contribution to the training and feedback on its relevance") keep "training" (question 9) |
| "CCG × SWA" and the SWA column of the partnership page | Unchanged | Still left out of the pages, as the owner decided earlier |
| Closing card "Thank you. Driving growth. Building partnerships. Winning together." | Removed | Never used |

The approved deck has 13 pages (the earlier `.pptx` had 11 slides), so the slide numbers cited in the copy's comments move; the tasks re-point them. The deck's pictures are generated and carry the CK Coaching Group and SWA logos; none of them is used on the site.

One line is not from either deck: the membership inclusion "A monthly session that combines business training, golf and networking." comes from the owner's planning call. It reads "business coaching" by default so the page does not use two names for the one offer.

## Order of work

This change is written against the specs as they will read once `update-ccg-site-photos-testimonials-programs` and `rate-limits-and-gg8-membership-lifecycle` are archived. **Apply can start now** (their code is committed). **Archive this change only after both are archived**, or the deltas that touch `ccg-public-site`, `hostinger-runtime`, `request-rate-limits` and the two lifecycle capabilities will not find their requirements. `openspec validate` reports these as informational until then.

## Impact

- **Code:** the whole `(gg8)` route group, `components/gg8`, `content/gg8-*`, `lib/gg8-*`, `lib/membership-*`, `lib/mailer.ts`, `lib/return-to.ts`, `lib/services.ts`, `lib/publish-gate.ts`, `lib/lead-service.ts`, `styles/gg8.css`, `content/partner-programs.ts`, `content/photos.ts`, `src/app/(ccg)/programs/page.tsx`, the admin enquiry views, `next.config.mjs`.
- **Data:** a C-Suite-database migration (drop price, plans, payments; rename the audit table) and a CCG-database migration (lead channel and interest values). Both forward-only. The Neon database and project keep their current names.
- **Assets:** about 6 MB of generated images, logos and the 3.9 MB crest model leave `public/gg8` (what stays, the course atlas plates and the section fonts, moves to `public/c-suite`); the 19 moved frames already exist under `public/photos`.
- **Tests:** the brand guard inverts (no GG8 or Grand Golf anywhere outside history), price, payment, poster and name-lineup tests go, redirect, photo-source and no-logo tests arrive; every `gg8-*` test file renames.
- **Docs:** `web/PRODUCT.md`, `web/DESIGN.md`, the GG8 surface brief, `scrollcraft/` notes, `web/.env.example`, the Pages workflow.
- **Dependencies:** none added.
- **Workflow:** build and verification on the NTFS copy, as in the previous change; checkpoints end with `pnpm test` and `pnpm build` green and a commit on `main-clean`.

## Decisions already made by the owner

Confirmed 3 Dec 2026 (task 1.1). Every assumption below holds as written, and each open question takes its default:

1. **Pricing goes all the way** (assumption 1, question 1): price, hand-recorded payments, paid-through and the derived "pending payment" and "lapsed" states all go; a membership is active or cancelled. Design D5's main path applies; its "hide the price only" alternative does not.
2. **Staff still review every sign-up** (assumption 2, question 1), eligibility unchanged.
3. **`/gg8` redirects permanently to `/c-suite`** (assumption 3, question 2).
4. **The Neon database and project names stay** (assumption 4); only the environment-variable names change.
5. **The C-Suite logo on CCG's Programs tile stays** (assumption 5, question 3). Erry's "no logos" covers the Grand Golf logos only.
6. **Only `/programs` loses golf frames** (assumption 6, question 7); the `/contact` lunches and the enquiry-band frames stay.
7. **The Jakarta course atlas stays** (assumption 7).
8. **The seven Indonesian lines go**, with nothing in their place (assumption 8, question 8).
9. **The three event-deck "training" lines follow the deck word for word** and are pinned by the copy test (assumption 9, question 9).
10. **"Business Coach" on page 2 is a picture caption**; the golf moments follow page 8 and nothing is added (assumption 10, question 10).
11. **Signage frames** (`s0107`, `s0125`, `s0149`; question 4) are used in the draft and decided at the pilot review (task 4.4).
12. **`S0112` is held back** (question 5).
13. **The sign-up wording of design D7 and the acceptance email ship as drafted** (question 6), reviewed again at the pilot. The membership inclusion reads "…business coaching, golf and networking."

No task is dropped or added.

## Assumptions to confirm

1. **Pricing goes all the way.** "Remove the pricing" is read as removing the price and everything that exists only because of it (hand-recorded payments, paid-through, "pending payment" and "lapsed"). If only the display should go, say so; design D5 lists what that would keep.
2. **Staff still review each sign-up.** Eligibility (CEO, owner or GM) is unchanged.
3. **`/c-suite` is the new path**, and `/gg8` redirects there.
4. **The Neon database and project names stay.** Only the environment-variable names change.
5. **The C-Suite logo on CCG's Programs tile stays.** The "no logos" request is read as the Grand Golf logos.
6. **Only `/programs` loses golf frames.** The four clubhouse lunches on `/contact` and the three clubhouse frames in the shared enquiry band stay.
7. **The Jakarta course atlas stays.** Its photographs are real and credited; its illustrated plates are not generated images.
8. **The Indonesian lines go.** The approved deck is English only, and its English lines repeat wording the pages already have, so none is added in their place.
9. **Where the approved deck still says "Training", the site does too** (the 08:00 agenda stop, the "Training materials" touchpoint and the Engagement outcome). Only the offer's name and the masterclass slide title moved to "Coaching".
10. **"Business Coach" on the deck's page 2 does not replace "Clubhouse".** The page has no words for it; the golf moments follow page 8.

## Open questions for the owner

1. Pricing scope (assumption 1) and whether sign-up should stay reviewed (assumption 2).
2. Redirect `/gg8` or let it 404 (assumption 3).
3. Does Erry's "no logos" also cover the C-Suite logo on the Programs tile (assumption 5)? If so the tile shows the name as type.
4. May the C-Suite photographs show a golf club's signage? Three of the nineteen do (the group at the country-club sign, the sponsor boards, the Oak-course hole marker). The copy still names no venue.
5. Is `S0112` (the loud multicolour sign) used on the C-Suite About page, or held back? It stays held back until decided.
6. Confirm the drafted sign-up wording (design D7) and the acceptance email.
7. Should the four `/contact` lunches and the three enquiry-band frames, which also show golfers and clubhouses, move to C-Suite too?
8. Keep the Indonesian lines as an added line under their English ones? The audience is Indonesian, but the approved deck dropped them (assumption 8).
9. The approved deck is only half renamed: its agenda still says "Business Training / Masterclass". Follow it word for word (default), or change the agenda and the other labels to "Coaching" so the page never mixes the two?
10. Is "Business Coach" on the deck's page 2 a real third element of the day (a coach on the course), or only a picture caption? If it is real, the golf section needs a line for it from the owner.
