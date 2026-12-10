## Context

See `proposal.md` for the motivation and the assumptions awaiting the owner. What the code looks like today, from reading it:

- **A second site inside the app.** `src/app/(gg8)` is its own root layout with `styles/gg8.css` (3,900 lines), two fonts and no CCG chrome. Pages: home (six scroll acts), program, about, membership, apply, sign-in, staff, staff/members, and form-post routes. 183 tracked files carry `gg8` in their path and about 160 mention it in their text.
- **Names live in one module** (`lib/gg8-brand.ts`, eight strings), guarded by `tests/unit/gg8-brand.test.ts`, which fails if any name is spelled elsewhere under `src/`.
- **Imagery.** Ten generated deck images (`arrive`, `cards`, `carts`, `connect`, `gate`, `invite`, `kit`, `learn`, `play`, `poster`, each at 800 and 1600 px; `cards` is not used) fill 17 slots across Home, Program, About, Membership and Sign-in. Logos: `crest.png`, `crest-3d.glb` (3.9 MB), `emblem`, `wordmark`, `lockup`, `ccg-logo`, `ccg-mark`, and the route's `icon.png`. Crest scenes: the hero finial, the closing crest, the crest across the page-transition doors, and the lintel. The Jakarta course atlas uses real, credited photographs and illustrated plates; it is not generated imagery.
- **Data.** The section has its own Prisma schema, client and migrations (`prisma-gg8/`, `prisma.gg8.config.ts`), its own Neon database and its own variable. The tables hold a plan price, a composite foreign key from applications and memberships to it, a hand-recorded payments table whose amount is months times price, and a paid-through date from which "pending payment", "active" and "lapsed" are derived. The CCG database's `lead` table has check constraints on channel `GG8` and interests `gg8-*`.
- **Price touches** 14 source files (the lifecycle service alone has 34 references), two emails, the staff pages, and the Home hero plaque.
- **CCG side.** `partner-programs.ts` imports the one allowed constant (`GG8_HOME`). `/programs` shows five runs of C-Suite frames and one inset: 19 frames in two sections, `course` and `room`. `content/photos.ts` is the typed ledger; `photo-ledger.test.ts` requires each of the 85 frames to be placed once.
- **Pages build.** `.github/workflows/pages.yml` deletes `src/app/(gg8)` and runs the second Prisma generate by its config name.
- **Copy comes from two decks.** `P` is `GG8/GG8_Training_Club_Proposal.pptx`; `E` was `CCG_SWA_Business_Training_Golf_Event.pptx`, now replaced by the approved PDF of 3 Dec 2026 (D13).
- **Two open changes edit the same files**, and this change's deltas assume both are archived (proposal, "Order of work").

## Goals / Non-Goals

**Goals:**
- One name everywhere a person, a crawler or a maintainer can see it, enforced by a test rather than by care.
- A price-free sign-up that keeps review, the audit trail and retention.
- Real event photographs in every photograph slot, none generated, none with a baked-in title or logo.
- A rename that is safe to deploy: reversible until the migrations run, with the order written down.

**Non-Goals:**
- No redesign. The section keeps its look (teak, gold, green, the carved doors and the horizontal pan); only the logo and price elements leave, and their gaps close.
- No new motion and no new copy beyond the lines in D7.
- No change to CCG's chrome, the K-nity tile, or the CCG enquiry flow's behaviour.
- The Neon database and project names, applied migration folders and archived OpenSpec changes keep their history; they are never edited.
- No rework of the course atlas.

## Decisions

### D1. One brand module, and a guard that inverts
`lib/c-suite-brand.ts` replaces `lib/gg8-brand.ts` and holds exactly three strings: `full` ("C-Suite Business Coaching & Golf"), `short` ("C-Suite") and `membership` ("C-Suite Business Coaching & Golf Membership"). The other five names go. The guard test now fails if any tracked file other than the allowlist contains `GG8`, `Gg8`, `gg8`, `Grand Golf`, `Golden G8`, `Go Go Training Club` or `Golf Group 8`, and it scans `git ls-files`, so a forgotten script, workflow or doc cannot hide. The allowlist, each entry with its reason in the test:
- `prisma/migrations/*` and `prisma-c-suite/migrations/*` older than this change (applied history; renaming them breaks `_prisma_migrations`);
- `openspec/**` (specs, open changes and the archive record history and the rename itself) and `CRIMSUN_POOL/**` (planning prompts);
- `next.config.mjs`, one redirect rule;
- `scripts/migrate-c-suite.mjs`, one warning that names the old variable (D4);
- the two new migrations, which must name the old objects to rename them;
- binary files, which the scan skips.

The "no SWA" check stays.

*Implementation (3 Dec 2026, task 3.6):* tests that must prove a former name or value is refused, redirected or absent (the redirect, the old return pages, the old channel and interest codes, the old variable) import it from one fixture, `web/tests/former-names.ts`, which is on the allowlist; so is the guard itself, which names the allowed paths. Three temporary entries leave with their tasks: `public/c-suite/*.webp.json` (4.5), `web/PRODUCT.md`, the old surface brief and `scrollcraft/` (5.1). The full name may also appear in CCG's own tile label and logo alt (`content/partner-programs.ts`, `content/photos.ts`), which predate the module and stay free of section imports. **Alternative rejected:** keeping a `GG8_NAMES` shim "for old links". It is the exact residue the owner asked to remove.

### D2. Path, route group and redirects
The route group `(gg8)` becomes `(c-suite)` and `/gg8` becomes `/c-suite`, with `git mv` so history follows. `lib/gg8-paths.ts` becomes `lib/c-suite-paths.ts` exporting `C_SUITE_HOME = "/c-suite"`; it stays dependency-free, and `partner-programs.ts` stays its only CCG importer (the existing isolation test is renamed, not weakened). `RETURN_PAGES` in `lib/return-to.ts` becomes `["/c-suite/membership/apply"]`; the old value is deliberately not accepted, so a stale `?next=/gg8/...` lands on the role home, as the `public-account` delta says.

Old addresses redirect in `next.config.mjs` with `redirects()` returning `/gg8` and `/gg8/:path*` to `/c-suite` and `/c-suite/:path*`, `permanent: true`. Next answers a permanent redirect with 308, which keeps the method, so a cached form that posts to `/gg8/membership/applications` still reaches its handler. The Pages build uses `output: "export"`, which cannot serve redirects, so the rule is added only when `GITHUB_PAGES` is not `1`. **Alternatives rejected:** a 404 for old paths (breaks bookmarks, the staff's own tab, and cached forms); redirecting in a proxy module (a second place to forget; config is declarative and testable).

`public/gg8/` becomes `public/c-suite/` and keeps only `courses/` (course plates), and `public/fonts/gg8/` becomes `public/fonts/c-suite/`. A test lists `public/c-suite/` and fails on anything outside that allowlist, which is how "no logo" is enforced for files (D8).

### D3. Rename mechanics: a mechanical commit first
The rename is one commit with no behaviour change, so a failure in it is a rename mistake and nothing else. Mapping, applied by a script that prints its plan before touching anything (dry run first, then `git mv` for files and a word-boundary replace for text):

| From | To |
|---|---|
| `src/app/(gg8)/gg8/**` | `src/app/(c-suite)/c-suite/**` |
| `components/gg8/`, `Gg8Nav`, `Gg8Menu`, `Gg8Gate`, `Gg8Scroll` | `components/c-suite/`, `CSuiteNav`, `CSuiteMenu`, `CSuiteGate`, `CSuiteScroll` |
| `content/gg8-copy.ts`, `-courses.ts`, `-membership-copy.ts` | `content/c-suite-copy.ts`, `-courses.ts`, `-membership-copy.ts` |
| `lib/gg8-*.ts` | `lib/c-suite-*.ts` |
| `styles/gg8.css`, class prefix `gg8-`, custom properties `--gg8-` | `styles/c-suite.css`, `cs-`, `--cs-` (no existing `cs-` names, checked) |
| `GG8_*` constants | `C_SUITE_*` |
| `Gg8*` types and functions (`gg8Db`, `createGg8Client`, `Gg8AuditEvent`) | `CSuite*` / `cSuite*` (`AuditEvent` for the model) |
| `prisma-gg8/`, `prisma.gg8.config.ts`, `src/generated/gg8-prisma` | `prisma-c-suite/`, `prisma.c-suite.config.ts`, `src/generated/c-suite-prisma` (ignored by git; regenerated) |
| `scripts/migrate-gg8.mjs`, `gg8-schema-version.mjs`, `gg8-retention.ts`; `pnpm db:gg8:migrate`, `gg8:retention` | `migrate-c-suite.mjs`, `c-suite-schema-version.mjs`, `c-suite-retention.ts`; `db:c-suite:migrate`, `c-suite:retention` |
| `tests/**/gg8-*` | `tests/**/c-suite-*` |
| `GG8_DATABASE_URL`, `GG8_DIRECT_URL`, `TEST_GG8_DATABASE_URL` | `C_SUITE_DATABASE_URL`, `C_SUITE_DIRECT_URL`, `TEST_C_SUITE_DATABASE_URL` |

Renaming the parent folder of the C-Suite migrations is safe: Prisma records each migration's own folder name, not its parent. Names that appear in a user-visible string are renamed by D1, not by the script, so that every one is read.

### D4. Environment variables and the deploy order
Hostinger holds `GG8_DATABASE_URL`; the new code reads `C_SUITE_DATABASE_URL`. The section already degrades to "applications are not open right now" without its variable, so a missed step costs sign-ups, never the CCG site. Order, in the migration plan below, is: set the new variable first, deploy, verify, remove the old one. `scripts/migrate-c-suite.mjs` prints one warning, naming the new variable, when it finds only the old name, so a missed step reads clearly in the build log. **Alternative rejected:** reading both names for a release; it is the shim D1 rejects, and the warning gives the same safety.

### D5. Price removal: what the C-Suite database becomes
Target shape, applied by one forward-only migration in `prisma-c-suite/migrations/` (the two earlier migrations are never edited):

- `membership_application`: loses `plan_code` and `price_idr` (and the foreign key and the "price matches plan" check that depend on them).
- `membership`: loses `plan_code`, `price_idr` and `paid_through`; its state is derived from `cancelled_at` alone (ACTIVE or CANCELLED).
- `membership_payment`: dropped.
- `membership_plan` and its append-only trigger and function: dropped.
- `gg8_audit_event` becomes `c_suite_audit_event`, with its trigger, function, constraints and index renamed to match. Its action check keeps `PAYMENT` as an allowed value so that history written before this change stays valid; no code writes it again.
- The partial unique indexes and checks that govern one open application and one live membership are untouched.

**Before the migration runs** (tasks 1.4 and 3.1): take a Neon snapshot of the C-Suite database; count rows in the application, membership and payment tables with a read-only query; export all three to a JSON file kept outside git. **If any payment row exists, stop and ask the owner**: it is the one table whose rows are irreplaceable records of money taken. A migration that needs a transaction runs inside one; it is rehearsed on the throwaway test database first (task 3.2), loaded with rows shaped like production's.

The lifecycle service loses `recordPayment`, the paid-through arithmetic and the derived `PENDING_PAYMENT` and `LAPSED` states, and keeps accept, decline, withdraw, cancel and erase. `membership-service` loses its price label. The staff `members` page loses the payment form and its columns. The audit writer loses the payment action.

**Alternative if the owner only wants the price hidden** (assumption 1): keep the plan, price and payment tables and every lifecycle rule, remove only what visitors, applicants and emails read, and write the listing, apply page and emails without a figure. That keeps a stored price on every application that its applicant never saw, which the retired pricing capability forbade by design, so it is not the default. It would drop tasks 3.2, 3.3 and 3.5 and the price parts of 3.6, and replace `c-suite-membership`'s "A membership is active until it is cancelled" with the lifecycle's derived states.

### D6. The CCG database: lead channel and interests
One migration in `prisma/migrations/`, forward-only: drop the three checks (`lead_channel`, `lead_interest`, `lead_channel_interest`), update existing rows (`channel` `GG8` to `C_SUITE`; interests `gg8-event`, `gg8-partnership`, `gg8-general` to `c-suite-event`, `c-suite-partnership`, `c-suite-general`), then re-add the checks with the new values and the same rule that a C-Suite interest goes only with the C-Suite channel. The same migration renames the two rate-limit buckets (`gg8.apply.account`, `gg8.withdraw.account` → `c-suite.apply.account`, `c-suite.withdraw.account`): it drops the `rate_limit_counter` bucket check, deletes the counters under the old names (each covers a 10-minute window, so nothing of value is lost), and re-adds the check with the new names; `RATE_LIMITS` and its callers follow (owner's decision, 3 Dec 2026, found during task 2.3). `lib/mailer.ts` (`LeadChannel`), `lib/publish-gate.ts` (`C_SUITE_INTEREST_CODES`), the lead service and the staff enquiry filter follow; the filter shows "C-Suite". The migration is rehearsed on the test database with legacy rows loaded first.

### D7. Sign-up copy (drafted; owner to confirm)
These are the only new words. Everything else keeps its wording and changes only its names.

| Where | Was | Now |
|---|---|---|
| Home hero plaque | small "MEMBERSHIP", the price, "per month" | small "MEMBERSHIP", "Sign up", "with your CCG account" |
| Home listing card | price block, then "Apply for membership" plaque | the price block goes; plaque: small "SIGN UP", "with your CCG account" |
| Home closing link | "Membership: Rp 5.000.000 per month" | "Membership: sign up with your CCG account" |
| Membership page, "How to join" | "Apply with your CCG account. We review every application and arrange payment with you directly. This site takes no payment." | "Sign up with your CCG account. We review every application and will be in touch." |
| Apply page | plan name and price line | plan name only; button reads "Sign up" |
| Acceptance email | "Your application for … (price) is accepted. We will contact you to arrange payment." | "Your application for C-Suite Business Coaching & Golf Membership is accepted." and "We will be in touch with the next steps." |
| Staff notice email subject | "New … application (price)" | "New C-Suite Business Coaching & Golf Membership application" |
| About, last section | "The first GG8 event" | "The first C-Suite event" |

Retained wording that mentions a monthly session or the club ("A monthly session that combines…", "The club") stays as the decks and the owner's terms have it; any rework of those is the owner's to ask for.

### D8. No logos: what goes, what replaces it
Removed from the repository: `crest.png`, `crest-3d.glb`, `emblem.webp`, `wordmark.webp`, `lockup.webp`, `ccg-logo.webp`, `ccg-mark.webp`, `poster-{800,1600}.webp`, the route's `icon.png`, `components/gg8/CrestStage.tsx` and `crest-scene.ts`. The `three` dependency stays: CCG's hero film uses it.

- **Lintel.** The name as type replaces crest and name; the lintel's height and links do not change.
- **Hero.** The finial that perched on the sign's corner is removed and the board keeps its place; the layout is checked at 390, 1024 and 1440 px and the gap closed.
- **Close.** The closing act drops its crest; its heading, line and links stay.
- **CCG's mark on the sign-in button (owner, 3 Dec 2026).** The one exception: `ccg-mark.webp` is back in `public/c-suite`, on the "Sign in with your CCG account" button (and the phone menu's "Sign in"), because the account is CCG's. The section still shows no logo of its own; `c-suite-public-files.test.ts` allows exactly this file.
- **Gate (page-transition doors).** The doors stay and still close and open; the crest image across the seam (it is the emblem file, so it would 404 once the file goes) and its two keyframes go, and nothing takes its place on the seam.
- **Sign-in, 404.** The photograph or emblem becomes a real photograph (sign-in) or nothing (404).
- **Tab icon.** None is declared; the layout adds an empty-data icon so browsers do not request a missing `/favicon.ico`.
- **Source art.** The untracked `GG8/` and `web/GG8/` folders hold the original logos. They stay on disk, are never staged, and the repository-wide guard of D1 does not see them because they are untracked.

### D9. Real photographs on the C-Suite pages
The registry (`content/photos.ts`) gains pages `"/c-suite"`, `"/c-suite/program"`, `"/c-suite/about"`, `"/c-suite/membership"` and `"/c-suite/sign-in"`. The 19 frames on CCG's `/programs` (sections `course` and `room`) are re-assigned there and tagged `topic: "golf"`; the tag is what lets a test say "no golf frame on a CCG page". Derivatives already exist under `public/photos` (the same pipeline, widths and measures), so no image is rebuilt. A section-local `Photo` renders them with the registry's `srcset`, its dimensions as reserved space, `loading="lazy"` below the first screen, and the focal region mapped to `object-position` so a narrow slot never crops through a face. Each slot keeps its present frame styling (the gold-stepped plates and the pan cards); the section does not adopt CCG's dissolve recipe, which is built for CCG's black ground.

The 19 frames were runs (alt `""`, one label per run). On C-Suite pages they stand alone, so each needs its own description: 19 short alt texts written from the run labels and the frame, reviewed at the pilot.

**Draft slot map** (17 slots, 19 frames; the pilot review may swap any of these, the rules in the spec may not move):

| Page and slot | Was | Draft frame |
|---|---|---|
| Home, hero plate | `gate` | `s0153` (wide, open fairway) |
| Home, hero "beyond" | `play` | `s0151` (wide, pond and striped fairway) |
| Home, pillar Learn | `learn` | `s0114` (tournament staff and players together) |
| Home, pillar Connect | `connect` | `s0127` (busy clubhouse dining hall) |
| Home, pillar Play | `play` | `s0139` (golfers together on a fairway) |
| Home, value lead | `arrive` | `s0107` (group at the club sign) |
| Home, value strip (3) | `carts`, `kit`, `invite` | `s0141`, `s0143`, `s0129` |
| Home, listing | `poster` | `s0155` (tall, pin flag) |
| Program, four slots | `arrive`, `learn`, `play`, `kit` | `s0149`, `s0115`, `s0145`, `s0147` |
| About, plate | `gate` | `s0131` (tall) |
| About, quiet strip | none | `s0105`, `s0106` |
| Membership, featured | `poster` | `s0109` |
| Sign-in, side photo | `gate` | `s0125` |

`s0107`, `s0125` and `s0149` carry readable third-party signage (open question 4). The copy still names no venue. Nineteen frames fill seventeen slots plus the two-frame About strip, so none is held back.

**As built (owner, 3 Dec 2026).** The owner kept the generated gate in the home hero's first screen and asked for the golf frames on the C-Suite pages now, and for no photographs at all below the partner tiles on CCG's `/programs`. The registry has four C-Suite pages (About gained no slot), fifteen slots and fifteen frames:

| Page and slot | Was | Frame |
|---|---|---|
| Home, hero plate | `gate` | `gate` (kept) |
| Home, hero "beyond" | `play` | `s0153` |
| Home, pillars Learn, Connect, Play | `learn`, `connect`, `play` | `s0114`, `s0127`, `s0139` |
| Home, value lead | `arrive` | `s0107` |
| Home, value strip (3) | `carts`, `kit`, `invite` | `s0141`, `s0151`, `s0129` |
| Home, listing | `play` (interim) | `s0109` |
| Program, head, masterclass, course, experience | `arrive`, `learn`, `play`, `kit` | `s0131`, `s0115`, `s0145`, `s0143` |
| Membership, listing | `play` (interim) | `s0105` |
| Sign-in, side photo | `gate` | `s0147` |

Held back with reasons: `s0106` (empty sky), `s0125` (sponsors' banner), `s0149` (a sign naming the venue), `s0155` (too tall for any slot), and the two group panels `c0073` and `c0025` (`c0025` still lends its faces to the close-ups). `s0107` shows a country club's sign, which the pilot review may swap.

**CCG after the move (as first planned).** `/programs` keeps its two group panels and the shared enquiry band; the five run blocks and the inset leave the page, and its test counts drop with them. Because the page loses most of its photography, it gets one `impeccable critique` and `polish` pass (D12), not a rebuild.

### D10. Photograph budget and checks on the new pages
Reuse the previous change's rules: no frame wider than its source, no horizontal scroll, weight at DPR 1 within 1.2 MB at 390 px and 3.5 MB at 1440 px for `/c-suite`, and layout shift under 0.1. The existing `narrow` project is DPR 3, so byte checks run in a DPR 1 project, as before. `/programs` is expected to get lighter; its byte test asserts it stays inside the budget, not at a number.

### D11. Order of commits, and why
1. Pre-flight: confirm the owner's assumptions, snapshot and count rows, baseline screenshots and a green baseline.
2. Mechanical rename (D3), no behaviour change, `pnpm test` and `pnpm build` green.
3. Removals and the two migrations (names, price, payments, logos, sections), the highest-risk step, with the data safeguards of D5.
4. Photographs, CCG `/programs`, and the owner's pilot review of the C-Suite Home.
5. Docs, deploy runbook, impeccable critique and polish, final gate.

Each step ends with `pnpm test`, `pnpm build` and a commit on `main-clean`. Splitting the rename from the removals is the same discipline the photography change used for its pilot: a visual or data failure should not hide inside a 400-file diff.

### D12. Design review
The removals change composition (hero finial, closing act, listing card, sign-in side), so after the photographs land, run `impeccable critique` on the C-Suite Home, Program, About, Membership and Sign-in, fix every P0 and P1, run `polish` on the same surfaces and on CCG `/programs`, and re-run the critique on Home. No `animate`: this change adds no motion and removes the crest's. The run must be a full two-assessment run to count.

### D13. Deck copy: what changes with the approved event deck
The copy modules cite two decks in their comments (`P` for the proposal, `E` for the first event deck). `E` is replaced by the approved PDF (13 pages). Its pages map to the old citations as `E2` to page 3, `E3` to 4, `E4` to 5, `E5` to 6, `E6` to 7, `E7` to 8, `E8` to 9, `E9` to 10, `E10` to 11 and `E11` to 12; pages 1, 2 and 13 are new (cover art, picture summary, end card) and supply no copy. Only these lines change; the rest of the copy already matches the approved deck word for word (checked slide by slide: the pillars and their short lines, the format line, the eight agenda stops, the masterclass steps and themes, the golf moments and suggestions, the five journey steps and touchpoints, the CCG delivery list, the four measures and the closing lines).

| Where | Was | Now |
|---|---|---|
| Hero line under the name (`P1`) | "**Business Training + Golf**: A one-day executive program" | "A one-day executive program". The name already says "Business Coaching & Golf", and repeating it as a subtitle would print the offer twice. |
| Page footer on every C-Suite page | name, "Business Training + Golf", CCG | name, CCG |
| Page description (metadata) | "…: Business Training + Golf, a one-day executive program by CCG." | "C-Suite Business Coaching & Golf, a one-day executive program by CCG." |
| Club lead, value lead, four value items, draft-agenda note (`E3`, `E4`, `E5`) | each followed by an Indonesian line (`lang="id"`) | the Indonesian lines, their copy fields and their style rule are deleted; the English lines above them stay |
| Membership inclusion (owner's call, not a deck) | "…business training, golf and networking." | "…business coaching, golf and networking." (owner to confirm, as before) |
| Citation comments | `E2`–`E11` against the first deck | the page numbers above, and the file name of the approved PDF |

Left alone on purpose, because the approved deck still words them this way: the agenda stop "Business training / masterclass", the touchpoint "Training materials", and the Engagement outcome ("Contribution to the training and feedback on its relevance", the proposal deck's wording of the event deck's "Training interaction / feedback"). The proposal deck's delivery role "Training and executive community" is not the event deck's and also stays. The copy test pins the three event-deck lines so a later change is deliberate. The masterclass section keeps its heading ("The masterclass", from `P7`).

**"Business Coach" (page 2).** The approved deck's picture summary puts "Business Coach", with no text, where the earlier one said "Clubhouse". The detail page (8) still says Clubhouse, with its line, so the three golf moments keep following it. Nothing is added for "Business Coach" until the owner says what it means (proposal question 10).

**SWA.** The approved deck still names the marketing partner on the cover, the footers, the partnership page and the end card. The pages keep leaving it out, and the guard that bans the name under `src/` stays.

## Risks / Trade-offs

- **[A wrong env-var order drops sign-ups]** → the section degrades to "not open right now" by design; the build warning names the new variable; the runbook sets it first.
- **[The migration destroys payment or price history]** → snapshot first, count first, export first, stop if any payment row exists; forward-only, so rollback is the snapshot.
- **[The rename misses a file]** → the guard scans every tracked file; type-checking catches renamed imports; the mechanical commit is separate so the diff is reviewable.
- **[Two open changes touch the same files]** → apply this change on top of their committed code, finish or park their remaining tasks first, and re-run their critique on `/programs` after D9, since this change alters that page.
- **[Spec ordering]** → the deltas that modify `ccg-public-site`, `hostinger-runtime` and `request-rate-limits` need those capabilities in the main specs. Archive the two open changes first; until then `openspec validate` shows informational notices, not failures.
- **[Photos show a golf club's signage]** → three frames, listed; the owner decides; the copy rule still holds.
- **[The hero looks bare without the crest]** → pilot review and critique; the board's own type carries the name; a fix is a layout task, not a logo.
- **[The approved deck is half renamed]** → the offer says "Coaching" everywhere the deck does, and the three lines it left as "Training" stay as written and are pinned by a test; question 9 lets the owner flip them in one commit.
- **[Search and bookmarks]** → permanent redirect; sitemap and canonical links, if any, use the new path.
- **[The tile's logo]** → the C-Suite logo on CCG's tile is treated as the owner's own artwork, not a Grand Golf logo (assumption 5). If Erry says otherwise, the tile shows the name as type, a two-file change.

## Migration Plan

1. In Neon, snapshot the C-Suite and CCG databases (or branch them). Run the read-only counts and the JSON export (task 3.1). Stop if any payment exists.
2. In Hostinger, add `C_SUITE_DATABASE_URL` (and `C_SUITE_DIRECT_URL` if the old direct URL was set) with the existing database's connection strings. Leave the old variables in place.
3. Push to `main-clean`. The build migrates the CCG database, then the C-Suite database, then builds. A failed C-Suite migration warns and the site still builds, as before.
4. Smoke test on the live site: `/c-suite` 200 with the new heading; `/gg8/membership` 308 to `/c-suite/membership`; `/c-suite/membership` shows no price; a signed-in test account reaches the apply form; the staff page lists applications; CCG `/` and `/programs` return 200 and the Programs tile links to `/c-suite`; the staff enquiry filter shows "C-Suite" and lists the older enquiries.
5. After one day with no errors, remove `GG8_DATABASE_URL` and `GG8_DIRECT_URL` from Hostinger.

**Rollback.** Code alone is not enough: the previous build expects the dropped columns. Redeploy the previous commit and restore both snapshots together, then restore the old variables. Test that path once on a branch before the real run.

## Open Questions

- **Drafted sign-up wording** (D7) and the 19 alt texts: both are reviewed at the pilot and cost nothing to change.
- **Whether a stronger favicon is wanted later**: none for now, by Erry's instruction.
- **Whether the course atlas keeps its illustrated plates** once the owner sees the section without the generated deck images: a follow-up if wanted, not part of this change.

**Wording edit (10 Dec 2026, from `c-suite-golf-passage`).** The page-transition doors were replaced by a golf passage, so this change's pending requirement text says "passage" where it said "doors". Behaviour is unchanged.
