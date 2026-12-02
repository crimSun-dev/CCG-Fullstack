## Context

See proposal.md for motivation and the owner's decisions. State of the code this design builds on (all read on 2 Dec 2026):

- **One photograph today.** The CK Song portrait on `/coach` (`web/public/brand/ck-song.jpg`, 604×688, plain `<img>`) dissolves into the ground through `.coach__portrait` (`src/styles/site.css`, mask gradients on four edges plus `filter: saturate(0.92) contrast(1.04)`). Its page comment records why it works: "The stage was already dark."
- **Pages are type and hairline rows.** `PRODUCT.md` and the layout CONTRACT refuse the stock-photo hero and the testimonial grid; `DESIGN.md` says "No second logo" and, for motion, gives Home one authored moment (the emblem assembly) with scroll-driven row entrances gated behind `html[data-motion]` and stopped under reduced motion.
- **People and programs come from Postgres.** `person` has no photo column (`id UUID` with no database default; Prisma supplies the uuid). Seeded order: CK Song (0), Erry Sunarli (1, title omitted), Sandi Benedicta (2), JS OH (3). `pnpm build` runs `scripts/migrate.mjs` then `scripts/seed-if-empty.ts` (which never reruns on a populated database), so a migration reaches Hostinger on deploy and a seed-only change would not.
- **Two builds.** Hostinger runs `output: "standalone"`. GitHub Pages runs `output: "export"` with `basePath: "/CCG-Fullstack"` and `images.unoptimized`. This version's `basePath` doc (`node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/basePath.md`) prefixes only `<Link>` and `next/image`; a plain `<img src>` or `<a href>` is not prefixed. `.github/workflows/pages.yml` patches that by rewriting `"/brand/` (and fonts, vendor, two hrefs) in **five named files only**.
- **Guards this change must respect.** `tests/unit/gg8-brand.test.ts` fails if any file under `src/` spells a GG8 name out (outside `lib/gg8-brand.ts`) or contains "SWA", comments included. `tests/unit/gg8-isolation.test.ts` forbids CCG files importing `gg8-db`, `gg8-availability` or `gg8-staff-action` (a dependency-free `lib/gg8-*` module is allowed). `tests/unit/site-nav.test.ts` asserts the navigation never links to GG8. `tests/e2e/gg8.spec.ts:72` asserts zero `/gg8` links on `/`, `/contact`, `/privacy`. `tests/e2e/public.spec.ts` asserts the `/programs/...` 404s and, at 390 px, no horizontal overflow. The Playwright `narrow` project is an iPhone 13 profile, which is device pixel ratio 3.
- **Tooling.** Python with Pillow (WebP and AVIF both available) is installed on the dev machine. Measured WebP quality 74: about 36 KB at 640 px, 92 KB at 1280 px, 162 KB at 1920 px for a typical frame.

## Goals / Non-Goals

**Goals:**
- A photographic layer that reads as designed, not as a gallery: every frame placed on purpose, none boxed, the CK Song frame untouched.
- Photography, testimonials, partner tiles and team rows share one content model, one asset path helper and one framing recipe, so adding or swapping a photo is a one-file change.
- Every standing guard stays green or is amended deliberately, in writing.
- The Impeccable critique, polish and animate passes are a gated stage of this change, not a follow-up.

**Non-Goals:**
- No change to the hero emblem film, the header, the footer, GG8 pages, or `.coach__portrait`.
- No testimonials CMS, `/testimonials` page, video, lightbox, upload UI or new catalog program.
- No new dependency, no image processing in `pnpm build`, no originals in git.
- No price, date, venue or "camp" wording for the partner programs; no K-nity Indonesian copy.

## Decisions

### D1. Plain `<img>` with pre-built WebP and one asset helper
All photographs and logos are rendered as plain `<img>` pointing at pre-built files in `public/photos/` and `public/partners/`. One helper, `assetUrl(path)`, prepends `process.env.NEXT_PUBLIC_ASSET_PREFIX`, which `next.config.mjs` sets through its `env` key to `/CCG-Fullstack` when `GITHUB_PAGES=1` and `""` otherwise (inlined at build time, so client components see it too). Every URL passes through it, `srcset` included.
- *Why:* matches `coach/page.tsx`; works under `images.unoptimized`; no runtime optimizer on Hostinger; avoids adding more swaps to the five-file workflow step, which half-rewrites a multi-URL `srcset`.
- *Guard:* the workflow swaps the literal `"/brand/` in five files, so an `assetUrl("/brand/...")` call inside one of them would be prefixed twice. New code lives outside those five files, and a unit test asserts none of them calls `assetUrl(`. CK Song's team photo, `/brand/ck-song.jpg`, is referenced from `team-media.ts` (not one of the five), so it is prefixed exactly once; `coach/page.tsx` keeps its literal path and its existing swap.
- *Rejected:* `next/image` (a runtime optimizer on Hostinger and still `unoptimized` on Pages, for no gain); CSS `background-image` (no `alt`, no `srcset`, no native lazy loading); more `sed`-style swaps.

### D2. A one-off pipeline produces derivatives, sidecars and measurements
`web/scripts/build-photos.py` (Pillow, run by hand on the dev machine, never in `pnpm build`) reads the supplied folders and writes to `public/photos/`:
- **Derivatives:** WebP at quality 74, never wider than the source. Wide frames (ratio ≥ 1.3): 640, 1280, 1920. Tall frames and portraits: 480, 960. Sandi's 468 px source is published at 468 and never enlarged. No EXIF or GPS in any output.
- **Sidecar** `<name>.webp.json` per file, following `public/gg8/`: origin file name, `"consent": "owner-confirmed 2026-12-02"`, created date, source dimensions, and the measurements below.
- **Measurements:** `edgeLuma` (mean relative luminance of a 6% strip on each of the four edges) and `p95Luma` (95th-percentile luminance of the frame). They are computed, not hand-set.
- **Logos:** both 2172×724 PNGs have a speckled matte fringe and wide padding; the script removes the fringe and trims the padding, then writes alpha WebP.
- **Budget:** about 20 MB committed; the task fails above 25 MB (the spec's cap). Originals stay in `Assets/` and are not tracked.
- *Rejected:* `sharp` or any new package (no new dependency, lockfile is mid-flight); AVIF (smaller but narrower tooling for no needed gain at this size); building derivatives in `pnpm build` (slows and risks the Hostinger build).

### D3. A typed registry and a ledger with a coverage test
`src/content/photos.ts` holds one entry per frame: id, source file, `width`/`height`, published widths, `kind` (`band`, `run`, `panel`, `inset`, `portrait`, `logo`), `focal` (face region, 0–1), measured `edgeLuma`/`p95Luma`, `alt` for standalone images, and its `page` assignment. The ledger below is the human-readable form of those assignments. Unit tests assert: every source file in both folders has an entry; every entry is placed exactly once (portraits aside); no page exceeds 24 frames; every standalone `kind` has non-empty `alt`; runs carry one label and `alt=""` members; no width exceeds its source (`RULE-021`, SOPHIA_INTRO_WEB_DEV).
- *Why a ledger:* "use every photo in every section" without an allocation becomes a gallery dump that the critique then deletes. The ledger makes "all of them" a checkable statement.

### D4. One framing recipe, parameterised by measurement
The recipe is the idea behind `.coach__portrait`: a four-edge mask so the frame dissolves into whatever ground is behind it, longest toward the copy, with the shared grade `saturate(0.92) contrast(1.04)`. It is generalised into a few custom properties per photo, derived from the measurements rather than hand-tuned: `--feather` (fade length, longer when `edgeLuma` is high) and `--dim` (a brightness multiplier, stronger when `edgeLuma` or `p95Luma` is high), plus a navy scrim (`#04101f` to `#0a2a52`, the mark's own range) where type sits. Variants: dark ground, paper ground (Home vision and welcome), tall panel. Starting values are tuned on screenshots in the pilot.
- `.coach__portrait` is **not edited**; a computed-style test pins its mask, filter and max-width at 390 and 1440 px.
- *Why measured:* the mask only hides what is dark or neutral. The rejected `CK SONG.jpeg` (bright amber wall, cluttered floor) would have shown as a box; a fixed mask for 85 unlike frames would do the same on every bright dinner or clubhouse frame.
- *Rejected:* a fixed mask for all frames; subject cut-outs or geometric masks (an Impeccable craft-floor ban: "geometric masks standing in for organic contours"); a duotone (flattens faces); per-photo hand-tuned CSS (drifts, and cannot be tested).
- *Text on photos:* `p95Luma` after `--dim` must give at least 4.5:1 (3:1 for large text) against the ink colour; a unit test computes it for every frame that carries type (`TRAP-067`, FULL_STACK_JS_STRATEGIES; `TRAP-037`, FULL_STACK_TESTING).

### D5. Runs, not grids
A `FrameRun` lays 2 to 4 frames in one row; their feathered ends overlap into one continuous horizon, aspect-true (a tall frame is narrower, never cropped through a face; the lesson of commit `6557673`). On phones one or two frames show at a time. A run carries one `aria-label`; its images take `alt=""` (the resolved alt-text conflict, below). No gallery grid, lightbox, mosaic or carousel.

### D6. Testimonials: typed content with an approval gate, server-side
`src/content/testimonials.ts` exports entries as a discriminated union: a **draft** has no speaker and no approval; an **approved** entry requires both `speaker { name, role?, org? }` and `approval { by, on, channel }`. The type makes "approved without a speaker" a compile error. Two readers exist: `listApproved()` for public pages and `listAllForStaff()` used only by `/admin/testimonials`. Draft text therefore never reaches a public page's markup or its serialized server-component payload.
- Tests: a unit test fails if any file outside `app/(ccg)/admin/testimonials/` imports `listAllForStaff`; an e2e test fetches every public route and asserts no draft string (read from the module) appears in the HTML, which includes the framework payload; a test asserts the Home section renders nothing, with no heading, while none is approved.
- The staff preview requires sign-in the way `/admin` does (logged out redirects to `/login`) and carries `noindex`.
- The lead: one large pull quote beside the CK Song frame (the existing portrait recipe), then the remaining quotes as hairline-ruled rows. No quote-mark icon, star rating, avatar circle or card grid (CONTRACT and Impeccable). The photo beside a quote is atmosphere; its alt text never says the speaker is pictured.
- Draft wording is Appendix B. `PROGRESS-003` (HANLIM_INDONESIA_FOUNDATIONAL_EXPERIENCE) is the model: placeholder content ships behind a marker plus a build-failing invariant.
- *Rejected:* a database table and admin UI (scope, and approval history would still need a human to attest it); filtering client-side (the text would already be in the payload); publishing drafts "for review" (a made-up quote under a real or implied person is a misleading endorsement; `PRODUCT.md` makes testimonials "absent and not to be invented").

### D7. Partner tiles live outside the catalog
`src/content/partner-programs.ts` holds the two tiles; `PUBLIC_PROGRAM_CODES` stays three, and `/programs/<anything else>` still 404s. `GG8_HOME` (`"/gg8"`) lives in a new dependency-free `src/lib/gg8-paths.ts` (so no GG8 database code is imported, and `gg8-isolation` stays green); the later GG8 rename changes that constant and the tile label only. A unit test asserts `GG8_HOME` is imported by `partner-programs.ts` alone, so "exactly one link" cannot be widened by accident. The tile label is the owner's wording, "C-Suite Business Coaching & Golf"; no new source text spells a GG8 name (`gg8-brand.test.ts`, comments included). On a Pages build the C-Suite tile renders without an `href` (the static copy may carry no GG8 link); K-nity always links to `https://k-nity.com` and opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`, the owner's decision 7), so the visitor keeps their place on the CCG site; the C-Suite tile is internal and stays in the same tab. A new-tab link should say so to screen-reader users, so the K-nity tile's accessible name carries a visually hidden "opens in a new tab" suffix. Tile copy is the drafted line each (open question 4).
- *Rejected:* adding two `program` rows and codes (breaks `local-build-proof`, `staff-account-skeleton`, `test_internship_path_is_404` and the database CHECK constraint, and invents detail pages the owner does not want).

### D8. Team: a migration, the seed, and a media map
No schema change. A migration adds Draven Chen idempotently; the seed gets the same row; a media map keyed by name gives each person a photo, focal point and optional link:
```sql
-- web/prisma/migrations/20261203000000_person_draven_chen/migration.sql
INSERT INTO "person" ("id", "name", "role", "bio", "sort_order", "is_founder")
SELECT gen_random_uuid(), 'Draven Chen',
       'Lead / Senior Developer · Software & Technology Engineer · Web Full Stack Engineer', '', 4, false
WHERE NOT EXISTS (SELECT 1 FROM "person" WHERE "name" = 'Draven Chen');
```
`id` is a `UUID` column with no database default, so `gen_random_uuid()` supplies it; it is built in from PostgreSQL 13 (confirm on the local test database and on Neon in the task). Because `pnpm build` runs `scripts/migrate.mjs`, the row reaches Hostinger on deploy. Names in the map must match the database exactly ("Sandi Benedicta", "JS OH"); a test asserts every seeded name has a map entry and a missing entry degrades to a text-only row, never a crash (so rolling the code back cannot break `/team`). Draven's portfolio link is `https://crimsun-dev.github.io/portfolio/`, `target="_blank"`, `rel="noopener noreferrer"`. Sandi's `SANDI.jpg` is used as supplied (468×936, a second person at its left edge): crop to Sandi by `focal`, cap at source width, flag `replaceable: true`. CK Song's tile reuses `/brand/ck-song.jpg`.
- *Rejected:* a `photo_url` column (a migration plus admin UI for assets that are code-reviewed anyway); seed-only (never reaches production); a code-only entry for Draven (not editable at `/admin`).

### D9. Motion: two authored moments at most, scroll-driven, behind the existing gate
The site already ships scroll-driven entrances "where supported", gated behind `html[data-motion]` and stopped under reduced motion. Photographs reuse that gate and that mechanism: any motion is CSS scroll-driven animation on `transform` or `opacity` of the moving layer, with the resting layout as the baseline, so reduced motion, no JavaScript and unsupporting browsers all show every photograph at rest. At most **two** authored photographic motions exist site-wide (so, with the hero assembly, three authored moments in total, and `DESIGN.md` is amended to say so); the `/programs` course run is the leading candidate for one. Nothing runs off screen and nothing loops. The Animate pass authors the thesis (task 9.3) and records it in `DESIGN.md`. A reveal on every frame is refused (Impeccable: "one identical entrance on every section").

### D10. Pilot first, then roll out; the Impeccable passes are a gated stage
Applying a visual across the whole site before the owner chose it was torn out once before (`MISTAKE-010`, HANLIM_INDONESIA_FOUNDATIONAL_EXPERIENCE). So checkpoint 2 wires **Home and Team only** and stops for the owner's and Erry's review of screenshots at 390 / 1024 / 1440; checkpoint 3 rolls out the rest.

Checkpoint 4 is the Impeccable pass, run on the NTFS copy (the app cannot boot on exFAT `G:`; `RULE-003`, `MISTAKE-001`, HANLIM…):
- **Critique** (`/impeccable critique`) on each touched surface, as two isolated sub-agent assessments (design review plus detector and browser evidence); a degraded single-context run does not count and is reported with its banner. Target the source path (for example `web/src/app/(ccg)/page.tsx`), not a dev-server URL. Fix every P0 and P1.
- **Polish** (`/impeccable polish`) per surface, then once more after animate: hierarchy, spacing, type, the real states (no JavaScript, reduced motion, slow image load with sized placeholders, keyboard focus), and the browser surfaces (selection, focus ring). It preserves the incumbent world; if the concept itself is wrong it says so rather than redesigning.
- **Animate** (`/impeccable animate`): a written motion thesis first, then implementation, then `impeccable motion-capture` normal and reduced, then the `impeccable-motion-reviewer` verdict. `ship` is required within two review rounds.
- **Re-critique** Home and `/programs` after polish and animate; the score must beat the first run with no P0 or P1 left. Both verdicts are recorded here, in this change.
- Run `impeccable context` once per session so `PRODUCT.md` and `DESIGN.md` are the judge. The detector hook (`/impeccable hooks on`) is optional while editing UI.
- Craft-floor bans apply throughout: no eyebrow above a heading, no same-size icon cards as structure, no gradient text beyond existing display sizes, no hard offset shadows, no decorative glass, no geometric masks standing in for contours.

### D11. Docs are amended, not worked around
`PRODUCT.md` (Users; Capabilities: three catalog programs plus two link-out tiles, testimonial and photo policy, Draven's row; Brand Commitments reworded so partner wordmarks appear only inside their Programs tile; `CLARIFY-002` resolved for the supplied 85 frames and five portraits only, the deck's own 45 images stay unplaced). `DESIGN.md` (a Photography section: recipe, grade, anti-patterns; Motion amended to three authored moments with the photographic thesis). `web/.impeccable/surfaces/src-app-page-tsx.md` (its "No photographs, no prices, no testimonials" line).

### Resolved conflicts (recorded so they are not relitigated)
1. **Every `<img>` needs non-empty alt** (`RULE-018`, `CHECK-015`, FULL_STACK_WEB_DEV_GUIDE / CHUNK_005) **vs 85 near-identical descriptions read aloud.** Winner: standalone and informative images keep descriptive alt; a run of atmosphere frames takes one descriptive label on the run and `alt=""` on members (WCAG's treatment of decorative images). Specificity decides; the Pool entry is the general rule.
2. **`gg8-site` "no link" vs the owner's C-Suite tile.** Winner: the owner's explicit request, narrowed to one tile on two pages, labelled in the owner's words (spec delta).
3. **"No photographs" (`CLARIFY-002`) and "nothing keeps spinning" vs photography in every section.** Winner: the owner's supplied photographs; the rule is amended (D11) and motion is bounded (D9).

### Photo ledger

**Amended 3 Dec 2026 after the pilot critique (owner's decisions 8 to 11 in proposal.md).** `web/src/content/photos.ts` and `photos-held-back.json` are now the source of truth; where the table below differs, they win:
- Held back: `C0015`, `C0029`, `C0035`, `C0048`, `C0054`, `C0059`, `S0119`.
- Home: why band `C0051`; benefits band `C0033`; testimonial place `C0027` until a quote is approved, then `C0038` and the `home-room` run. The vision and welcome sections have none.
- Moved: `C0053` to `/why`, `C0045` to `/philosophy`. `/team`: people first, then the run `C0075`, `C0071`, `S0121` and the band `S0118`.
- The partner tiles have no photographs (decision 14): `S0139` moves to `/programs`, `S0161` to `/locations`.
- D9 as built: the photographs move by light only (`filter`), in two moments, `.house-lights` on Home and `.frame-run` wherever a run stands. They are gated by `prefers-reduced-motion` and `scripting` media queries rather than `html[data-motion]`, which only Home sets. `/programs`' course run will use the second, not a third.
- D4's paper-ground variant is removed. D8: portraits are cropped (`portrait-crops.json`), CK Song's from `/brand/ck-song.jpg`, and a second migration (`20261203010000_person_draven_title`) sets Draven's title.
- `<Photo>` passes the source limit as `--src-max`; layout classes tighten it with `--cap`. An inline `max-width` had silently defeated every class cap.

Legend: `C0033` is `CCG/IMG-20261202-WA0033.jpg`; `S0139` is `C-Suite/IMG-20261202-WA0139.jpg`. `*` marks sources under 1600 px wide: inset only, never full-bleed. Roles: **band** wide, **run** 2 to 4 overlapping frames, **panel** tall frame beside copy, **inset** small. Placement within a page is the design pass's call; the frame-to-page allocation is the contract (checked by script on 2 Dec 2026: all 40 CCG and 45 C-Suite frames present on disk, each placed once, none twice). Themes decide the pages: stage and teaching with Why, Philosophy, Coach; groups with Programs and Home; dinners with Philosophy, Team, Contact; golf with the C-Suite program; Seoul with Locations.

| Page / section | Frames | Notes |
|---|---|---|
| **Home: vision** (paper) | `C0033`, `C0035` | Power Talk 2.0 group. Paper variant. |
| **Home: welcome note** (paper) | `C0015` | CK Song's candid, rejected as a portrait on black; the warm wall may suit the paper field (the critique judges). |
| **Home: why** | `C0051`, `C0053` | Rooms from behind, quiet behind the orbit. |
| **Home: programs** (one per row) | Advisory `C0007`; Group `C0002`; Premium `C0021`; C-Suite `S0139`; K-nity `S0161` | A face for each row, small, right column. |
| **Home: benefits and values band** | `C0045`, `C0048` | Slides on stage. |
| **Home: testimonials** | lead `C0038`; rows `C0057`, `C0065`, `C0081`, `C0070` (one run, `home-room`) | CK Song frame beside the lead quote. Owner, 2 Dec 2026: shown now. Until a quote is approved, `C0038` stands as a band with the run under it, with no heading and no words. |
| **Home: team strip** | five portraits | CK Song, Erry, Sandi, OH, Draven. |
| **Home: close** | `C0078` | The night group. |
| `/why` | `C0040`, `C0042`, `C0058`, `C0059*`, `C0054*` | Two insets from the 1280 px duplicates. |
| `/philosophy` | vision/mission `C0010`, `C0018`; values run `C0023`, `C0029`, `C0031`; purpose `C0063` | Tall dinners in the values run. |
| `/coach` | existing portrait (unchanged); `C0004`, `C0027`, `C0061` | |
| `/programs` | `C0073`, `C0025` (group panels); "the course" run `S0105`, `S0106`, `S0107`, `S0109`, `S0112`, `S0141`, `S0143`, `S0145`, `S0147`, `S0149`, `S0151`, `S0153`, `S0155`; "the room" run `S0114`, `S0115`, `S0125`, `S0127`, `S0129`, `S0131` | 21 frames; the course run is the strongest candidate for an authored motion. `S0112` is a loud multicolour venue sign (open question 5). |
| `/programs/leadership-advisory` | `C0086`, `C0094*`, `S0168` | One-to-one and working sessions. |
| `/programs/group-coaching` | `C0096*`, `C0076` | |
| `/programs/premium-coaching` | `C0068`, `C0012`, `S0176` | |
| `/team` | five portraits; `C0075`, `C0071`, `S0118`, `S0119*`, `S0121` | `C0071` is a ceremony in traditional dress, off-theme (open question 5). |
| `/locations` (Seoul side) | `S0101`, `S0102`, `S0103`, `S0104`, `S0157`, `S0159`, `S0162`, `S0164`, `S0166`, `S0170`, `S0172`, `S0174` | Skyline, streets, campus, a street group. The Jakarta side has none (no Jakarta photo was supplied). |
| `/contact` | `S0110`, `S0113`, `S0116`, `S0117` | Beside the address column, never behind the form. |
| **Shared `EnquireBand`** (every inner page) | pool `S0123`, `S0134`, `S0137`, one chosen per route | Never the same frame as another on that page. |

Counts: CCG 40 (Home 16, `/why` 5, `/philosophy` 6, `/coach` 3, `/programs` 2, details 6, `/team` 2); C-Suite 45 (`/programs` 19, `/locations` 12, `/contact` 4, `/team` 3, band 3, Home 2, details 2). Skipped on purpose: nothing; `WA0015`'s downscaled twin `PEOPLE/CK SONG.jpeg` is reviewed and not used.

### Draft testimonial wording (Appendix; DRAFT until a speaker approves)
Written from the deck's own language (values "Respect and Integrity"; "sees beyond your limits and guides you to greatness"; quarterly group days). No numbers or outcomes, so a real speaker can sincerely stand behind them or edit them. `speaker` stays `null` until a person approves; record approval as `approval: { by, on, channel }`.
1. **(Lead, about CK Song)** "CK doesn't hand you answers. He asks the question you've been avoiding, and then he stays in the room while you work out what to do about it."
2. "I came for help with the business. I left with a clearer way of leading the people in it."
3. "It felt less like a seminar and more like a room of leaders who finally had permission to be honest."
4. "Respect and Integrity aren't slogans here. You can feel them in how he runs the room."
5. "Coming back every quarter, I realised the group was as valuable as the coaching."
6. "In Seoul or in Jakarta, it's the same: he listens first."

## Risks / Trade-offs

- **[Byte budget may not hold]** At 21 frames the `/programs` desktop total is near 3.4 MB by measured sizes, and an iPhone-class device (device pixel ratio 3, which the `narrow` project uses) would fetch the next width up. → The budget tests pin device pixel ratio 1 explicitly and the spec says so. Task 2 re-measures; if a page cannot meet the budget, the answer is fewer or smaller frames on that page, decided with the owner, not a silently looser number.
- **[A bright frame reads as a box]** The failure that rejected `CK SONG.jpeg`. → Measured `edgeLuma` drives feather and dim; the pilot gate shows the worst frames (clubhouse and dinner interiors) first; the critique looks for exactly this.
- **[85 photos read as a gallery dump]** → The ledger, runs instead of grids, the 24-per-page cap, the four-in-viewport rule, and the Impeccable critique with a re-score.
- **[A loud or off-theme frame cheapens the page]** `S0112` (multicolour club sign) is the clearest case; `C0071` (a ceremony) is the other. → Open question 5; the design pass may demote either to an inset.
- **[Repository size]** About 20 MB of binary assets in git, permanently. → Derivatives only, one commit per checkpoint, hard cap 25 MB; originals stay in `Assets/`.
- **[Double-prefixed URLs on Pages]** → Rule and unit test in D1; a `GITHUB_PAGES=1` build is part of every checkpoint's verification.
- **[Testimonial approval is hand-recorded]** A developer could mark one approved wrongly. → The type forces speaker and approval fields; the record is a reviewed commit; the owner is the only source of the approval channel and date.
- **[Impeccable sub-agents unavailable in the apply session]** Critique then runs degraded, which the skill treats as a failed run. → Task 9.1 records the banner and does not count it; rerun where the sub-agent tool exists.
- **[Scroll-driven animation unsupported in some browsers]** → The resting layout is the baseline; motion is enhancement only (D9).
- **[Interim naming mismatch]** A tile named "C-Suite Business Coaching & Golf" lands on a page titled "Grand Golf Business Training Club" until the GG8 rename. → Open question 9; one constant and one label change later.
- **[Collision with the open dependency change]** `patch-dependency-vulnerabilities` is mid-flight on the lockfile. → No dependency is added, and `pnpm-lock.yaml` is not touched.

## Migration Plan

1. Checkpoint 1 (assets, helper, tiles, team, testimonial module) is additive and ships dark: nothing visible changes until pages consume it, except the two tiles and Draven's row.
2. Deploy on Hostinger: `pnpm build` runs the migration, so Draven's row appears with the deploy; the Pages workflow needs no new swaps if every URL uses `assetUrl()`.
3. Roll back by reverting the checkpoint's commit. The migration is forward-only: a rolled-back code base leaves Draven's row in the database, which `/team` shows as a text-only row (D8). Removing the row, if wanted, is a manual `DELETE` and not part of rollback.
4. Each checkpoint ends with `pnpm test`, `pnpm build` (typecheck must pass; commit `540fca6` is the reminder), a `GITHUB_PAGES=1` build, and `@narrow` Playwright, all on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`, then a commit on `main-clean`. No AI-attribution trailers in commits (owner preference). `CRIMSUN_POOL/` stays untracked.

## Open Questions

Deferrable (they do not change the specs, the approach or the task breakdown); the owner-facing questions are in proposal.md.
- Exact `focal` region per frame: set when the ledger becomes `photos.ts`, reviewed in the pilot.
- Which two runs carry the authored motions: the `/programs` course run is the default; the second is chosen in the animate pass.
- Final WebP quality and published widths per kind: tuned in task 2 against the byte budget.
- How the C-Suite tile looks without an `href` on the Pages copy (a quiet static row): decided in the polish pass.
- Whether `gen_random_uuid()` is built in on the local test Postgres (needs 13 or later); if not, the migration adds `CREATE EXTENSION IF NOT EXISTS pgcrypto` first.
