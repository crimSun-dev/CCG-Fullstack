## Why

CCG and SWA are launching a "Business Training + Golf" executive programme: a one-day Learn → Connect → Play experience (source: `CCG_SWA_Business_Training_Golf_Event.pptx`). It needs a home on the CCG site under its own name, **GG8 Training Club** (GG8 TC). The section is open only to people who already hold a CCG account, so the club works as a members' room inside the CCG ecosystem rather than another public brochure page. This change delivers the bare-bones system (routes, access gate, data, enquiry flow) so a later design pass can style it without touching behaviour.

## What Changes

- Add a members-only GG8 section at `/gg8`, with an overview page (`/gg8`) and a contact page (`/gg8/contact`). Any signed-in CCG account, whatever its role, may enter. Anonymous visitors are sent to sign in and told they can register.
- Add sign-in **return-to** for GG8. Password sign-in, registration, and Google sign-in accept a requested return page and honour it only when it is one of the GG8 pages. Every other value falls back to today's role-based landing.
- Add GG8 enquiries. A signed-in account submits an enquiry from `/gg8/contact`, and it is stored alongside CCG enquiries, marked as GG8 and tied to the account. The name and email come from the account. Interests are GG8-specific: attend the event, partnership/sponsorship, general. Spam trap, consent, rate limit, staff notice email, and staff read access match `/contact`.
- Staff see each enquiry's channel (CCG or GG8) on the staff page and can filter by it.
- Add one naming registry so each GG8 name has a fixed job:
  - "GG8 TC" for navigation and links
  - "GG8 Training Club" as the page heading
  - "Go Go Training Club" as a secondary line only
  - "Golf Group 8 Training Club" for formal text such as email subjects and page descriptions
  - "Golden G8 Gate" for the sign-in gate wording
- Fixed GG8 copy is transcribed from the PPTX only: pillars, why-this-event, a **draft** one-day agenda, the training flow and themes, the golf format, and the CCG/SWA partnership roles. No dates, venue, prices, faculty, sponsors or testimonials appear, because the deck has none.
- Add a "GG8 TC" link to the site navigation and the account page. The GitHub Pages static copy leaves out the GG8 pages and their nav link.
- GG8 pages are never indexed by search engines.
- Unstyled semantic HTML only. No emblem, palette, layout or motion. The design comes later.
- `/contact`, `/api/v1/leads`, and the three public programs are unchanged. GG8 is **not** a program.

## Capabilities

### New Capabilities
- `gg8-training-club`: the members-only GG8 section. Covers the sign-in gate, return to GG8 after sign-in, the name lineup and where each variant appears, fixed deck-sourced content with nothing invented, and exclusion from indexing and from the static export.
- `gg8-enquiry`: the GG8 contact flow. Signed-in submission only, identity taken from the account, GG8 interest list, shared spam/consent/rate-limit/notice behaviour, channel marking, staff visibility and filtering, and separation from the public CCG enquiry endpoint.

### Modified Capabilities
- `public-account`: in "Who may hold an account", sign-in no longer always lands on the role's home page. When an allowed GG8 return page was requested, sign-in lands there instead.

## Impact

- **Database (`web/prisma/schema.prisma`, new migration)**: `lead` gains a channel column (CCG/GG8, existing rows CCG) and an optional link to the submitting account. The interest CHECK gains three GG8 codes, and a new CHECK ties GG8 interests to the GG8 channel. No new tables.
- **Routes (`web/src/app/`)**: new `gg8/` (layout, overview, contact, enquiry handler). `login`, `register`, and `login/google` (start and callback) are modified to carry the return page.
- **Libraries (`web/src/lib/`)**: `lead-service`, `publish-gate` (GG8 interest list), `mailer` (channel in the notice), `login-page`, plus new GG8 access, return-to and naming modules. New `web/src/content/gg8-copy.ts`.
- **UI entry points**: `SiteNav`, `/account`, and the staff lead list on `/admin`.
- **Build/deploy**: `.github/workflows/pages.yml` prunes `src/app/gg8`. The Hostinger standalone build is unchanged: same app, same process, same database.
- **Docs**: `web/PRODUCT.md` (users, capabilities, GG8 section). The three-program commitment stays.
- **Open questions for the owner** (not blocking, nothing is invented in the meantime):
  - The event date, venue and course.
  - Whether SWA needs to see GG8 enquiries.
  - Whether GG8 will later narrow to invited members.
  - Whether the deck's English/Bahasa Indonesia mix is kept verbatim.
