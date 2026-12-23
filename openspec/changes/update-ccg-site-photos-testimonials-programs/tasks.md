Working rules for every task below. Work from `web/`; read `web/AGENTS.md` and the matching guide in `web/node_modules/next/dist/docs/` before touching Next code. Build and verify on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web` (`G:` is exFAT: the app cannot boot there, and `npx next dev --webpack` is needed because Turbopack cannot create junctions on `G:`). `pnpm build` and the db and e2e suites need `DATABASE_URL`, `TEST_DATABASE_URL` and `TEST_GG8_DATABASE_URL` pointing at local Postgres; when one is missing, run what can run, write down exactly what did not, and leave that task unticked rather than claiming it. Add no dependency and do not touch `pnpm-lock.yaml`. No new source text, comment included, may spell a GG8 name or contain "SWA" (`gg8-brand.test.ts`). Defaults assumed for the open owner questions (proposal.md) until the owner answers: OH's frame is used as supplied; the tile copy is the drafted line each; `S0112` and `C0071` render as insets; the logos are re-matted here; Draven keeps the "CCG management team" heading; the interim GG8 naming mismatch is accepted. Each checkpoint ends with a commit on `main-clean` (no AI-attribution trailers; leave `CRIMSUN_POOL/` untracked).

## 1. Checkpoint 1 · Baseline and registry

- [x] 1.1 Sync the NTFS copy with the working tree, then record the baseline: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e` (both projects), and a `GITHUB_PAGES=1` build, each with its result or its blocker. Capture "before" screenshots of Home, `/programs`, `/team` and `/coach` at 390, 1024 and 1440 px into `web/.impeccable/review/baseline/`. Verify the results are written in this task's notes.
  - *Notes (2 Dec 2026):* the NTFS copy was synced from `web/` with robocopy (no deletes; `.env`, `node_modules`, `.next` excluded), then `pnpm install --frozen-lockfile` and `pnpm db:generate`. One PATH entry on this machine ends in a stray quote (`C:\Program Files\nodejs"`), which stops pnpm scripts from finding `node`; every run below strips it for the session only.
    - `pnpm typecheck`: clean.
    - `pnpm test:unit`: 268 / 269. The one failure, `lab-bridge.test.ts` "finds this repo's lab from web/", is specific to the copy: `C:\Users\Draven Chen\src` has no sibling `lab/`. Not related to this change.
    - `pnpm test` (db project): **blocked**. The copy's `.env` has no `TEST_GG8_DATABASE_URL`, so `tests/db/global-setup.ts` stops before any db test runs.
    - `pnpm build`: exit 0. It applied five pending CCG migrations to the local `ccg_public`, skipped the GG8 migrations ("No GG8_DATABASE_URL") and the seed ("already has 3 programs").
    - `pnpm test:e2e`: **blocked** for the same reason: `tests/e2e/global-setup.ts` migrates `TEST_GG8_DATABASE_URL` first.
    - `GITHUB_PAGES=1` build: exit 0, with 14 static routes. It was reproduced locally from `pages.yml` (the route pruning and the five-file rewrite, then `next build`), and the copy was re-synced afterwards. A stale `.next/dev/types` from an earlier `next dev` broke the first attempt, so `.next` is now cleared first, as on CI.
    - Screenshots: 12 files, `web/.impeccable/review/baseline/{home,programs,team,coach}-{390,1024,1440}.png`, full page at device pixel ratio 1 with reduced motion. Without reduced motion, the scroll reveals hide rows once they leave the viewport.
  - *Follow-up (2 Dec 2026, after `TEST_GG8_DATABASE_URL` was set to the local `ccg_gg8_test`):* the two blocked suites now run on the code after checkpoint 1.
    - `pnpm test`: 473 passed, 1 skipped, plus the copy-specific `lab-bridge` failure.
    - `pnpm test:e2e`: 63 / 63 across both projects.
    - Before the e2e run, clear `.next/cache` after `pnpm build`. Otherwise the e2e server, which runs on the test database, serves the office list `pnpm build` cached from `ccg_public`, whose Jakarta address was edited locally, and `test_contact_page_has_no_bank_account` fails. The code under test is not involved.
- [x] 1.2 Create `web/src/content/photos.ts` from the design's ledger: one typed entry for each of the 85 frames, the five portraits and the two logos (id, source file, dimensions, `kind`, `focal`, page assignment, `alt` for standalone images). Add `tests/unit/photo-ledger.test.ts`. Verify it passes, and fails when a frame is removed, when one is assigned twice, or when a page exceeds 24 frames (try each against a temporary edit).
  - *Notes:* 11 / 11 pass, with the on-disk check live (`PHOTO_ASSETS_DIR` pointed at `Assets/`). Three temporary edits on the NTFS copy:
    - Removing `c0033` fails "holds 40 CCG and 45 C-Suite", "has an entry for every supplied file" and "gives every run one label, two to four members".
    - Duplicating `c0078` onto `/team` fails "holds 40 CCG…", "has an entry for every supplied file" and "places every frame exactly once".
    - Moving `s0162`, `s0166` and `s0174` to `/programs` (25 with the band frame) fails "puts no more than 24 frames on any page".
    - The restored file passes 11 / 11.
  - The 13-frame course run is split into three runs of four, plus `S0112` as an inset; the 6-frame room run into two runs of three. A run holds 2 to 4 frames (D5).
  - The run labels and every alt name no one except CK Song (`C0015`) and the five portraits. `C0038` stays "a speaker" (open question 2).
  - `PEOPLE/CK SONG.jpeg` is listed in `NOT_PUBLISHED` with the owner's reason.

## 2. Photo pipeline

- [x] 2.1 Write `web/scripts/build-photos.py` (Pillow; not part of `pnpm build`). It reads the supplied folders under `Assets/` and writes WebP derivatives to `web/public/photos/` at quality 74: wide frames 640 / 1280 / 1920, tall frames and portraits 480 / 960, never wider than the source, with no EXIF. Verify by running it: every output is WebP, no output is wider than its source, and `Image.getexif()` is empty on every file.
  - *Notes:* the script also uses numpy and scipy (already installed; neither is a project dependency). It converts embedded ICC profiles to sRGB before resizing.
    - A source narrower than its top standard width is published at its own width: Erry at 480 / 746, Sandi at 468, `C0054` / `C0059` at 640 / 1280, the 1600 px frames at 640 / 1280 / 1600.
    - Check: 220 files (216 photos, 4 logos), all WebP. `getexif()` is empty and there are no exif or xmp chunks on every file; none is wider than its source; every sidecar's size matches its file.
- [x] 2.2 Have the script write `<name>.webp.json` beside each file (origin file, `"consent": "owner-confirmed 2026-12-02"`, created date, source size) and measure `edgeLuma` (four 6% edge strips) and `p95Luma`. Feed both into `photos.ts`. Verify a unit test: every file has a sidecar with all fields, values lie in 0 to 1, and a second run of the script gives identical values.
  - *Notes:* the measurements go to `src/content/photo-measures.json`, which `photos.ts` imports (`measuresOf()`, `builtOf()`).
    - `createdAt` is the camera's capture date when there is one, else the supply date, so a rerun is byte-stable.
    - `tests/unit/photo-sidecars.test.ts`: 4 / 4. It checks every field, that values lie in 0 to 1, that the registry's expected widths match the files with no strays, and that source sizes agree.
    - A second full run produced a `photo-measures.json` byte-identical to the first (`cmp`).
- [x] 2.3 Re-matte `Assets/Neon Gradient K-nity Logo.png` and `Assets/C-Suite Coaching & Golf.png`: remove the speckled fringe, trim the padding, and write alpha WebP to `web/public/partners/`. Verify by compositing each on `#030507` and on the paper field at 4x zoom and finding no flecks, with padding of at most 4% per side; save the two composites in the task notes.
  - *Notes:* method:
    - Keep the connected shapes at alpha ≥ 160 that cover at least 0.04% of the image.
    - Drop C-Suite's pure-yellow fringe by colour, and fill pinholes while leaving counters open.
    - Make the cores opaque, keep two pixels of original soft edge, discard edge haze under alpha 16 and any pixel not joined to a glyph, then trim with 2% padding per axis.
    - Results:
      - C-Suite: 1491×383, 31 shapes, 0 flecks, padding 1.95% / 1.83% / 1.95% / 1.83%.
      - K-nity: 2153×692, 6 shapes, 0 flecks, padding 1.9% / 1.88%.
    - Composites (1x whole mark plus a 4x band through the worst fringe, on `#030507` and `#f1f3f5`) are in the session scratchpad under `logo-composites/`. Every one was inspected and is clean.
    - The C-Suite letters lose the thin dark outline the original PNG drew around them.
- [x] 2.4 Weigh the set. Add `tests/unit/photo-files.test.ts` asserting the published photo set totals at most 25 MB and that no tracked file under the repo is a source JPEG from the supplied folders. Record the real total, and from the derivative sizes estimate the desktop and phone totals for `/programs` and Home against the 3.5 MB and 1.2 MB budgets. Verify the test passes; if an estimate is over budget, stop and raise it with the owner before continuing (fewer or smaller frames on that page).
  - *Notes:* the real total is 21.44 MB of WebP (21.42 MB in `public/photos`, 0.10 MB in `public/partners`, sidecars included), under the 25 MB cap. The test passes 2 / 2 from `G:`, where git is available; on the NTFS copy the originals check skips because the copy is not a git checkout.
    - Estimates at device pixel ratio 1, assuming bands full width, panels 45%, insets 30% (60% on a phone), and runs splitting the viewport:

      | Page | 1440 px | 390 px |
      |---|---|---|
      | Home | 1.16 MB | 0.70 MB |
      | `/programs` | 1.85 MB | **1.15 MB** of 1.2 MB |

    - `/programs` on a phone is the tight one; task 7.4's measured check decides.

## 3. Asset helper and Pages

- [x] 3.1 Add `assetUrl()` and set `NEXT_PUBLIC_ASSET_PREFIX` through the `env` key in `next.config.mjs` (`/CCG-Fullstack` when `GITHUB_PAGES=1`, else empty). Verify a unit test for both prefixes, and a test that none of the five files the Pages workflow rewrites (`site.css`, `LogoMark.tsx`, `ScrollStage.tsx`, `(ccg)/layout.tsx`, `coach/page.tsx`) calls `assetUrl(`.
  - *Notes:* `src/lib/asset-url.ts`. `tests/unit/asset-url.test.ts` passes 5 / 5: both prefixes, both `next.config.mjs` states, and the five-file check. Where `.github/` is present it also asserts the workflow still names those five files.
- [x] 3.2 Add the `<Photo>` component: a plain `<img>` with `srcset` and `sizes` from the registry, explicit `width` and `height`, `loading="lazy"` (one `eager` allowed per page), `decoding="async"`, `alt` from the registry. Verify unit tests for each attribute, for `alt=""` on run members, and that nothing is rendered wider than the source.
  - *Notes:* `src/components/Photo.tsx`. Its inline style carries `max-width: min(100%, <top width>px)`, `object-position` at the focal centre, and the measured `--feather` / `--dim`, which 7.1's classes consume. `tests/unit/photo-component.test.ts` passes 8 / 8.
- [x] 3.3 Prove the prefix on a static build. Run the `GITHUB_PAGES=1` build, apply the workflow's rewrite step locally, and grep the output: every photo and logo URL starts with `/CCG-Fullstack/photos/` or `/CCG-Fullstack/partners/`, none starts with a bare `/photos/`. Verify the grep result is in the task notes (it covers the partner logos and portraits that tasks 4 and 5 place).
  - *Notes:* proven on 3 Dec 2026 with Home and `/team` placed: 390 photo and logo URLs in the output, the logo-mask URLs included, all under `/CCG-Fullstack/`; none without it; no `/gg8` link. Repeat at 9.5, when the other pages carry photographs.

## 4. Programs partner tiles

- [x] 4.1 Add `web/src/lib/gg8-paths.ts` (`GG8_HOME = "/gg8"`, no imports) and `web/src/content/partner-programs.ts` (two tiles, the owner's label "C-Suite Business Coaching & Golf", logos from 2.3, one drafted line each, K-nity `https://k-nity.com` with `target="_blank"` and `rel="noopener noreferrer"`, plus a screen-reader-only "opens in a new tab" suffix on its accessible name). Verify unit tests: `GG8_HOME` is imported by `partner-programs.ts` only; the tile text has no price, calendar date, venue or the word "camp"; `gg8-brand.test.ts`, `gg8-isolation.test.ts` and `site-nav.test.ts` stay green untouched.
  - *Notes:* `tests/unit/partner-programs.test.ts` passes 6 / 6, and the three guards pass unedited.
    - `partnerTiles()` returns `href: null` for the C-Suite tile when an asset prefix is set; only the Pages build sets one.
    - The screen-reader suffix text is exported as `NEW_TAB_NOTE`; the tile component (4.2) renders it.
- [x] 4.2 Render the tiles after the three catalog rows on `/` and `/programs`; on a `GITHUB_PAGES=1` build the C-Suite tile has no `href`. Verify with Playwright: five entries in order; exactly one `a[href="/gg8"]` on each page, inside Programs; the K-nity link goes to `https://k-nity.com` with `target="_blank"` and `rel="noopener noreferrer"` while the C-Suite link has no `target`; `/programs/kenity`, `/programs/camp`, `/programs/c-suite`, `/kenity` and `/camp` return 404; the static build output has no `/gg8` link.
  - *Notes:* `src/components/PartnerTiles.tsx`. On Home the tiles are extra rows in `.program-rows`; on `/programs` they are extra sections in `.program-list`. The wordmark is the title; tile styles are in `site.css`.
    - `tests/e2e/partners.spec.ts` passes 9 / 9 with Playwright against a production build (`next build --webpack`, then `next start`) on the NTFS copy.
    - Because of the `TEST_GG8_DATABASE_URL` blocker (1.1) it ran through a local, uncommitted config: no global setup, the server on :3300, data from the local `ccg_public`. None of these specs reads the test database. Rerun inside the real suite once the variable is set.
    - Static build (`pages-out-tiles`): no `href` containing `/gg8` anywhere. The C-Suite tile renders as `<span class="partner-tile__mark">`, and all 60 partner-logo URLs start with `/CCG-Fullstack/partners/`.
- [x] 4.3 Amend `web/tests/e2e/gg8.spec.ts` ("CCG pages keep their chrome and have no GG8 link"): `/` has exactly one `/gg8` link, `/contact` and `/privacy` have none, and none says "GG8 TC". Verify the amended test passes, and fails if a `/gg8` link is added to the site header.
  - *Notes:* the test now also asserts that the header and footer hold no `/gg8` link and that the one on `/` is on the C-Suite tile inside `.programs-home`.
    - `gg8.spec.ts` imports DB fixtures at load, so the test body was copied verbatim into a temporary spec and run with the same local config. It passes.
    - With `<a href="/gg8">` added to `SiteNav`'s header on the copy and the app rebuilt, it fails ("Expected: 1, Received: 2" on `/`).
    - The header was restored from `G:` and the temporary spec deleted.

## 5. Team data

- [x] 5.1 Add `web/prisma/migrations/20261203000000_person_draven_chen/migration.sql` (the idempotent insert in design D8) and the same row in `web/prisma/seed.ts` (sort order 4, the owner's role line). Add a db test that runs the migration SQL twice against a database holding the four existing people. Verify exactly one Draven Chen row with sort order 4 after both runs, and update `tests/db/seed.test.ts` to expect five people. Confirm `gen_random_uuid()` exists on the local test Postgres and on Neon (`SHOW server_version`, 13 or later); if not, add `CREATE EXTENSION IF NOT EXISTS pgcrypto` first.
  - *Notes:* `tests/db/person-draven-migration.test.ts` and the five-people case in `seed.test.ts` pass 9 / 9 on the CCG test database. The test removes Draven, asserts the four earlier people, runs the SQL twice, then asserts one row at sort order 4 and five people in all. It also asserts the server is at version 13 or later, which passed.
    - Neon (CCG project `polished-haze-80073411`, read-only query): PostgreSQL 18.7, `gen_random_uuid` present, 4 people, no Draven row. No `pgcrypto` line is needed.
    - The db project's own global setup needs `TEST_GG8_DATABASE_URL` (1.1), so these ran under a local, uncommitted vitest config on the NTFS copy. It does the CCG half of the setup (`migrate deploy` and the seed on `TEST_DATABASE_URL`).
    - Every CCG db file passes the same way: 14 files, 122 tests. The 4 GG8 db files cannot load without their database.
- [x] 5.2 Add `web/src/content/team-media.ts` keyed by exact database name ("CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"): photo id, `focal`, optional link. CK Song uses `/brand/ck-song.jpg` through `assetUrl()` (not from a file the Pages workflow rewrites); Sandi uses `SANDI.jpg` cropped to her by `focal`, capped at source width, marked `replaceable: true`; Draven's link is `https://crimsun-dev.github.io/portfolio/`. Verify unit tests: every seeded name has an entry, and a missing entry renders a text-only row without throwing.
  - *Notes:* `src/content/team-media.ts` holds the photo id and the optional link; the focal region and `replaceable` stay in the photo registry. `src/components/TeamPerson.tsx` renders one row; its `showPhoto` prop stays off until 8.2.
    - `tests/unit/team-media.test.ts` passes 7 / 7. It reads the seeded names from `seed.ts`'s text, so no database code loads.
- [x] 5.3 Update `/team` (and its Home strip, later) to render the five people in order with Draven's role line and portfolio link (`target="_blank"`, `rel="noopener noreferrer"`), Erry's title still omitted, no email or phone. Photos arrive in 8.2. Verify with Playwright and update the team assertions in `tests/e2e/public.spec.ts`: five names in order, Draven's link attributes, no `mailto:` or `tel:` in the team section.
  - *Notes:* `/team` renders `TeamPerson`. `.team__text { display: contents }` keeps today's row layout, and Home's team strip is now 5 columns so Draven is not orphaned.
    - New test in `public.spec.ts`: five names in order; Draven's role, link, `target`, `rel` and "opens in a new tab"; Erry with no line; no `mailto:`, `tel:` or email. It passes, with the existing team test, through the local config (see 4.2).
    - **Finding:** `content.listPeople()` is an `unstable_cache` entry with no expiry, kept in `.next/cache`, which survives `next build`. The first local build after the migration still served four people, until `.next/cache` was cleared.
    - If Hostinger's build directory keeps `.next/cache` between deploys, Draven will not appear after the deploy until a people save at `/admin` revalidates the `people` tag. Check after the deploy (raised with the owner).

- [ ] 5.4 Add Erry Sunarli's website and a description (owner request, 2 Dec 2026). Give his `team-media.ts` entry the link `https://www.errysunarli.com/` (`target="_blank"`, `rel="noopener noreferrer"`, the screen-reader "opens in a new tab" suffix, as Draven's), and give him a short description (his `person.bio`, editable at `/admin`). Draft the description from his own site, and show it to the owner and Erry for approval before it ships; until approved, the bio stays empty. His title stays omitted until confirmed, as before. Amend the `ccg-public-site` Team requirement to name his link. Verify unit tests (his entry links out with the new-tab attributes) and the `public.spec.ts` team test (his link present, still no title line, no email or phone), and record the approved wording and who approved it in this task's notes.
  - *Notes (23 Dec 2026):* replaced by the change `add-erry-coach-section`, which carries his description, its approval and its release; his link and title were already live.

## 6. Testimonials (content and gate)

- [x] 6.1 Add `web/src/content/testimonials.ts`: a discriminated union where an approved entry requires `speaker` and `approval { by, on, channel }`, `listApproved()` for public pages, `listAllForStaff()` for the preview only, and the six drafts from the design seeded with `speaker: null`. Verify unit tests: an approved entry without a speaker fails type-checking (`@ts-expect-error` test), `listApproved()` is empty today, and no file outside `app/(ccg)/admin/testimonials/` imports `listAllForStaff`.
  - *Notes:* `tests/unit/testimonials.test.ts` passes 5 / 5. `pnpm typecheck` is clean with three `@ts-expect-error` lines (approved with no speaker, approved with no approval, a draft carrying an approval), so each misuse is a type error. `listApproved()` also refuses them at run time.
- [x] 6.2 Add the staff preview `/admin/testimonials`: signed-in staff only, `noindex`, every entry shown, unapproved ones marked as drafts. Verify with Playwright, as in `admin.spec.ts`: a logged-out request redirects to `/login` with no testimonial text in the response, and a signed-in staff account sees the drafts marked.
  - *Notes:* the page is built, with the same guard as `/admin` (`currentAdmin()`, else `/login`; `canReadLeads`, else `/account`) and robots `noindex`.
    - `tests/e2e/testimonials.spec.ts` "the staff preview needs sign-in…" passes through the local config: the bare request redirects to `/login`, and neither the redirect nor the login page carries any draft fragment.
    - "signed-in staff see every testimonial, drafts marked" passes in the full `pnpm test:e2e` run (63 / 63) once `TEST_GG8_DATABASE_URL` was set. It checks the six rows marked "Draft, not approved" and robots `noindex`.
- [x] 6.3 Add the Home testimonial section component, which renders nothing (no heading) while no entry is approved. Verify with Playwright: fetch every public route and assert no draft string appears in the HTML (the framework payload included) and no testimonial heading appears. Add a unit render with a fixture approved entry about CK Song: it leads the section, shows the attribution exactly as approved, and shows no star, avatar circle or quote icon.
  - *Notes:* `src/components/scenes/Testimonials.tsx`, placed on Home before the team strip.
    - The e2e test passes through the local config. It fetches 13 public routes, the 404 included, both as HTML and with `RSC: 1` (the flight payload). It asserts none of the six drafts' longest quote-free fragments, no "In their words" heading and no `testimonials__` class.
    - `tests/unit/testimonials-section.test.ts` passes 4 / 4: empty output; the CK fixture leads with exact attribution and no invented role; the `C0038` lead frame's alt does not name the speaker; no star, avatar or quote glyph and no `<svg>`.
- [x] 6.4 Checkpoint 1 gate. Run `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e` and the `GITHUB_PAGES=1` build on the NTFS copy. Verify all green (or blockers recorded), `git status` clean for product files, then commit on `main-clean`.
  - *Notes:* committed as `470d45a` on `main-clean` (not pushed), with no attribution trailer.
    - `pnpm test:unit`: 321 / 321 from `G:`. On the NTFS copy it is 319 + 1 skipped (the git-only originals check) + the copy-specific `lab-bridge` failure noted in 1.1.
    - `pnpm typecheck`: clean.
    - `pnpm build`: exit 0. It applied `20261203000000_person_draven_chen` to the local `ccg_public`.
    - `GITHUB_PAGES=1` build: exit 0 (`pages-out-cp1`). It has no `/gg8` href, no bare `/photos/` or `/partners/` URL, and no testimonial markup.
    - The db project and `pnpm test:e2e` were blocked at commit time. Once the variable was set they ran on the same code: `pnpm test` 473 passed, `pnpm test:e2e` 63 / 63 (see 1.1).
    - `web/.impeccable/review/` is git-ignored, so the baseline screenshots stay local.

## 7. Checkpoint 2 · Framing system

- [x] 7.1 Add the framing recipe to `web/src/styles/site.css` as new classes (dark ground, paper ground, tall panel) driven by per-photo custom properties `--feather` and `--dim` from the measurements, the shared grade `saturate(0.92) contrast(1.04)`, and the navy scrim `#04101f` to `#0a2a52` where type sits. Do not edit `.coach__portrait`. Verify a Playwright test pinning `.coach__portrait`'s computed `mask-image`, `filter` and `max-width` at 390 and 1440 px, recorded before any other edit and passing after.
  - *Notes:* `site.css` now has `.frame` (four-edge mask driven by `--feather`, the shared grade plus `brightness(var(--dim))`), `.frame--paper` (no darkening), `.frame--panel` (a longer fade toward the floor), `.frame--inset`, `.frame-scrim` (the frame under type, with the navy scrim at 60%) and `.frame-run`. `.coach__portrait`'s rules are untouched: no diff against the baseline commit.
    - `src/lib/framing.ts` derives `--feather` (14% to 30% by `edgeLuma`) and `--dim` (by `edgeLuma` and `p95Luma`, and for frames that carry type, by the AA limit). `<Photo>` sets both inline.
    - `tests/e2e/framing.spec.ts` pins `.coach__portrait`'s computed `mask-image`, `filter` and `max-width` at 390 and 1440. The values were recorded from the build before any framing CSS, and the test passes after.
- [x] 7.2 Add `<FrameRun>` (2 to 4 aspect-true frames with feathered, overlapping ends; one `aria-label` for the run; one or two frames visible on a phone). Verify unit tests for the label, the `alt=""` members and the frame limits, and a screenshot of one run at 390 and 1440 px with no visible frame edge.
  - *Notes:* `src/components/FrameRun.tsx`: `role="img"` with the run's one label, silent members, and each member's `flex-grow` set to its own aspect ratio, so heights match with no crop.
    - Only the run's outer ends take the full feather; inner edges cross-fade over a 2.5% overlap. The first screenshot showed bright tall frames darkening into separate vignettes at their seams, which this fixes.
    - Phones get two frames to a row.
    - `tests/unit/frame-run.test.ts` passes 5 / 5: one label, `alt=""` members, every registered run renders its frames in order, 1 or 5 frames throw, flex shares match the aspect ratios, and no inline border, radius or shadow.
    - Screenshots at 390 and 1440 of `why-rooms` (dark), `home-vision` (paper), `programs-course-1` (tall, bright) and a scrim block, from a temporary page on the NTFS copy (deleted): no hard frame edge.
- [x] 7.3 Add the contrast test: for every placement that carries type over a photo, `p95Luma` after `--dim` and the scrim gives at least 4.5:1 for body text and 3:1 for large text against the ink colour. Verify it passes, and fails if a frame's `--dim` is removed.
  - *Notes:* `TEXT_OVER` in `photos.ts` lists the placements that carry type: Home's close (`c0078`) and the enquiry-band pool, all "large".
    - `tests/unit/framing-contrast.test.ts` passes 8 / 8. Each placement meets its ratio after `--dim` and the scrim, computed conservatively (brightness taken as linear, the scrim's lighter end).
    - The brightest, `s0123` (p95 0.67), passes with its `--dim` and fails without it.
    - The test reads `site.css` to confirm the scrim it assumes is the one painted.
- [x] 7.4 Add Playwright page checks shared by every page: no horizontal overflow at 390; every `img` has `naturalWidth > 0` after a full scroll; photograph bytes after a full scroll at device pixel ratio 1 (override the iPhone profile's 3 explicitly) at most 1.2 MB at 390 px and 3.5 MB at 1440 px; cumulative layout shift under 0.1; every photograph has no border, shadow or radius above 2 px. Verify the checks run against Home and fail on a deliberately oversized test image.
  - *Notes:* `tests/e2e/photo-checks.ts` (`photoReport()` and `violations()`) and `tests/e2e/photo-pages.spec.ts`. Each check uses its own browser context at device pixel ratio 1 (the iPhone profile's 3 does not apply), walks the page, waits for every image, and counts the bytes of `/photos/`, `/partners/` and the CK Song portrait.
    - Home passes at 390 and 1440.
    - The negative case injects eight real 1920 px files (about 1.6 MB) into Home at 390, and the byte check fails as intended. A fulfilled Playwright route reports an empty body, so real files are used.
    - Pages join `PAGES` as 8.x and 9.x place them. Home already loads `/brand/ck-song.jpg` (62.5 KB, likely a preload from the prefetched `/coach`); it is counted.

## 8. Pilot · Home and Team

- [x] 8.1 Place Home's frames from the ledger (vision, welcome note, why, the five program rows, benefits band, close), the testimonial section with the CK Song lead beside the existing portrait recipe, and the team strip with the five portraits. Verify Home at 390, 1024 and 1440 px by screenshot: no visible frame edge, no face cropped, text readable, at most four frames in any viewport; and the 7.4 checks pass for `/`.
  - *Notes:* all 18 Home frames are placed:
    - the vision run (paper)
    - `C0015` beside the welcome note (paper, cropped 4:5 around his face)
    - the why run between the orbit and the answer, as the ledger says ("quiet behind the orbit")
    - a 16:10 inset in each of the five program rows (the rows are tall enough that four never share a screen)
    - the benefits run
    - the testimonial frames
    - the five portraits in the team strip
    - `C0078` behind "Get in touch" only, never behind the addresses, under a feathered navy veil

    **Owner's decision (2 Dec 2026):** the testimonial frames show now. While no quote is approved, `C0038` stands as a band where testimonials will go, with `C0057`, `C0065`, `C0081` and `C0070` as one run (`home-room`) under it. There is no heading and no quoted wording. Once a quote is approved, `Testimonials` takes the frames over.

    **Counting rule, made explicit:** for "at most four frames in any viewport", a run counts once, as one continuous strip (D5); portraits and logos are not event frames. Counting every member separately, five frames in one spot cannot stay under four on a 900 px screen without an empty gap of about 900 px.

    Checks: `photo-pages.spec.ts` passes for `/` at 390 and 1440 (bytes, layout shift, no border or radius, no sideways scroll, at most four on screen). The new "shows exactly the frames the ledger gives it" check passes.

    Screenshots: `web/.impeccable/review/pilot/home-{390,1024,1440}.png`, reviewed for frame edges, cropped faces and readability.
    - **Correction (3 Dec 2026, found by the 8.3 critique):** the CSS size caps on the welcome photo and the phone team portraits never applied, because `Photo.tsx` sets `max-width` inline. Measured: the welcome frame is 467 px wide at 1440 (19rem intended), the portraits 326 px at 390 (9.5rem intended). To fix in 8.3.
- [x] 8.2 Place `/team`'s frames and the five portraits (CK Song the existing portrait, Sandi cropped to her, Draven's tile with role and link). Verify `/team` by screenshot at the same three widths and the 7.4 checks for `/team`.
  - *Notes:* five portrait rows. Portraits are framed 4:5 around their focal point (Sandi cropped to her) and the name and role grid is kept.
    - `S0118` sits under the title as a 16:7 band (4:3 on phones). `C0075`, `S0121`, `C0071` and `S0119` sit together after the list: the panel beside the sofa, the two insets under it.
    - Bug found and fixed: `TeamPerson` had rendered portraits without the `frame` classes, so they had no mask and stretched to the image's height attribute.
    - `photo-pages.spec.ts` passes for `/team` at 390 and 1440, along with its ledger check and the two team tests in `public.spec.ts`.
    - Screenshots: `web/.impeccable/review/pilot/team-{390,1024,1440}.png`.
    - **Correction (3 Dec 2026, found by the 8.3 critique):** the same inline `max-width` defeats the caps on `.team__gathering-panel` (350 px wide at 390, 18rem intended). To fix in 8.3.
- [x] 8.3 Pilot critique. Run `impeccable context` once, then `/impeccable critique` on Home and `/team` (source paths, two isolated assessments; a degraded run does not count). Fix every P0 and P1, apply polish to what it finds, and save the snapshots. Verify the critique reports no P0 or P1 on re-run of the two pages, with the snapshot files named in the task notes.
  - *Notes (first run, 3 Dec 2026):* two isolated assessments per page, not degraded. Home 21/32 (P0 0, P1 4) and `/team` 21/32 (P0 0, P1 3). Snapshots are in `web/.impeccable/critique/`. Several P1 fixes need the owner's decision: near-duplicate photos, the testimonial-slot photos, photos on the white sections, and the team wording.
    - The detector's 1440 px URL scan timed out on both pages, probably on a `/login?_rsc` prefetch that stays open; its `--cdp` mode was used instead.
    - **Owner's answers (3 Dec 2026):** drop near-duplicates; one calm photo in the testimonial place; photos on dark sections only; "Lead Developer" and "The CCG team". Recorded in proposal.md (8 to 11), design.md and the spec delta.
    - **Fixes:** matching portrait crops; people before event photos on `/team`, with roles under names and a link from CK Song to `/coach`; size limits that apply (`--src-max` and `--cap`, with a test that measures the rendered widths); compact phone team rows; a second "Get in touch" after the why answer; the two partners set apart from CCG's three programs; a stronger measured dim for bright areas inside a frame; program facts that no longer break mid-phrase; the orbit under the figures below 1160 px.
    - After the fixes: `pnpm test:e2e` 73 / 73, unit 335 passed (only the copy-specific `lab-bridge` failure).
    - **Re-runs, each with fresh isolated reviewers:** run 2: `/team` 23/32 with no P0 or P1; Home 20/32 with one P1 (the two cited figures were tied to scroll position and stood at false values). They now always show the real value, so Home's count-up motion is gone and `DESIGN.md` must say so in 9.4. Run 3: Home 23/32 with no P0 or P1. Small fixes after run 3 (title-only wipe, phone arrow, focus ring, one alt text) were checked by tests and screenshots, not by a fourth run.
    - Snapshots: `web/.impeccable/critique/2026-12-02T17-*__src-app-ccg-page-tsx.md` and `…__src-app-ccg-team-page-tsx.md`.
    - JS OH's portrait is now `OH3.jpeg`, chosen from seven new photos, after the last critique run.
    - Final gates: `pnpm test:e2e` 82 / 82; `pnpm test` 490 passed (only the copy-specific `lab-bridge` failure).
> **Note, 4 Dec 2026:** `reduce-ccg-photo-rotation` replaced most of the photographs that 8.4, 9.5 and section 10 review, and cleared several sections. Review the site as that change leaves it. The rule in 9.5 that all 85 frames are placed once is now: each of 89 frames has at most one still place, or opens from a field, or is held back.

- [ ] 8.4 STOP for review. Send the owner and Erry the Home and `/team` screenshots at 390 / 1024 / 1440, with the baseline beside them, and record their decisions: the look, OH's background sign, `S0112` and `C0071`, the tile copy, the K-nity tab, the team heading. Do not start group 9 until they approve. Verify their answers are written in this task's notes and the ledger is updated for any dropped or demoted frame.
  - *Answers so far (the owner, 3 Dec 2026):* near-duplicates dropped; one calm photo in the testimonial place; dark sections only; "Lead Developer" and "The CCG team"; guest photographs stay uncaptioned, for the human touch (so `C0071` stays); Draven's sunglasses stay; JS OH's new portrait replaces the one with the university sign.
  - *Still to answer before group 9:* approval of the look by the owner and Erry; `S0112` on `/programs`; the tile copy. The screenshots are in `web/.impeccable/review/pilot/`, the earlier ones in `baseline/`.
  - *More answers (3 Dec 2026):* the partner tiles have no description, only their logos as animated buttons. The owner asked for the animation pass now, then commit and push of the pilot. Approval of the look for the other pages, and `S0112`, are still open.

## 9. Checkpoint 3 · Roll-out

  - *Owner, 3 Dec 2026 (decisions 15 to 18):* go ahead with every page, photographs on Home's white vision section too, living fields that can become a section's backdrop, kept formal; Erry's role is "GM Indonesia". `S0112` is held back until the owner decides.

- [x] 9.1 Place `/why`, `/philosophy` (including the values run) and `/coach` (the existing portrait untouched, three frames added). Verify by screenshot at 390 / 1024 / 1440, the 7.4 checks on each, and the `.coach__portrait` computed-style test still passing.
- [x] 9.2 Place `/programs` (the two group panels, the "course" run and the "room" run) and the three program detail pages. Verify by screenshot, the 7.4 checks on all four pages, and that `/programs` stays within the 24-frame cap and both byte budgets.
  - *Superseded on `/programs` (owner, 3 Dec 2026):* no photographs below the partner tiles. The two group panels are held back (`c0025` still lends its faces to the close-ups), and the 19 golf frames went to the C-Suite pages (rename-gg8-to-c-suite-coaching-golf, tasks 4.1 and 4.6). The program detail pages are unchanged.
- [x] 9.3 Place `/locations` (Seoul side), `/contact` (beside the address column, never behind the form) and the shared enquiry band (a deterministic per-route frame from its three-frame pool, never a frame already on that page). Verify by screenshot, the 7.4 checks on both pages and a sample of three inner pages carrying the band.
- [x] 9.4 Amend the docs: `web/PRODUCT.md` (users; capabilities; testimonial and photo policy; Draven's row; Brand Commitments reworded for partner wordmarks inside their tile only; `CLARIFY-002` resolved for the supplied 85 frames and five portraits, the deck's own 45 images stay unplaced), `web/DESIGN.md` (a Photography section: recipe, grade, anti-patterns; Motion stated as three authored moments, the photographic thesis to be filled in 10.4), and `web/.impeccable/surfaces/src-app-page-tsx.md`. Verify with a search that no remaining line says "no photographs", "no testimonials" or "exactly three public programs" without the new qualification.
  - *Partly done, 3 Dec 2026:* `DESIGN.md` has the Photography and Motion rules, and `PRODUCT.md` and the Home brief no longer say "no photographs" or that CCG never links to the club. Left for the roll-out: users, capabilities and Draven's row in `PRODUCT.md`.
  - *Done, 3 Dec 2026, together with the rename change's 5.1:* `PRODUCT.md` has the partner tiles, the photograph and testimonial policy, the five-person team with Draven's row, and Brand Commitments (partner wordmarks only inside their Programs tile); `CLARIFY-002` stays resolved for the supplied frames only. `DESIGN.md` says golf photographs belong to the C-Suite section. No line says "no photographs", "no testimonials" or "exactly three public programs" without the qualification.
- [ ] 9.5 Checkpoint 3 gate. Verify the ledger test passes with all 85 frames placed once, the 7.4 checks pass on every page in the ledger, the hero film, `/privacy`, `/login`, `/register`, `/account`, `/admin` and the 404 page contain no event photograph, `pnpm test`, `pnpm build`, `pnpm test:e2e`, and the `GITHUB_PAGES=1` build are green (or blockers recorded), then commit on `main-clean`.

## 10. Checkpoint 4 · Impeccable design pass

- [ ] 10.1 Set up. On the NTFS copy, start the app, confirm `impeccable shot` captures a page, confirm a sub-agent tool is available (if not, say so: the critique then runs degraded and does not count), and run `impeccable context` so `PRODUCT.md` and `DESIGN.md` are the judge. Optionally turn the detector hook on with `/impeccable hooks on`. Verify a shot of Home exists at 390 and 1440 px.
- [ ] 10.2 Critique every touched surface with `/impeccable critique`: Home, `/programs`, `/team`, `/coach`, `/locations`, `/contact`, `/why`, `/philosophy` and one program detail page. Verify each run is a full two-assessment run, each snapshot is saved, and the first-run scores and P0/P1 lists are recorded in design.md under a "Verdicts" heading.
- [ ] 10.3 Fix every P0 and P1, then run `/impeccable polish` on each surface: hierarchy, spacing, type, the real states (no JavaScript, reduced motion, a slow image load with sized placeholders, keyboard focus) and browser surfaces (selection colour, focus ring). Preserve the incumbent world; if a surface's concept is wrong, record that and ask rather than redesigning. Verify with `impeccable shot` at 390 / 1024 / 1440 and the 7.4 checks, and that no P0 or P1 from 10.2 remains.
- [x] 10.4 Animate with `/impeccable animate`. Write the motion thesis first (at most two authored photographic moments, CSS scroll-driven, behind the existing `html[data-motion]` gate, the `/programs` course run as the leading candidate), implement it, then run `impeccable motion-capture` once normally and once with reduced motion, and run the `impeccable-motion-reviewer`. Verify a `ship` verdict within two review rounds, with the capture directories and the verdict named in the task notes; record the thesis in `web/DESIGN.md`. Check the motion budget test: at most two authored motions, none running off screen, every photograph at rest with reduced motion or JavaScript off.
  - *Notes (done early, at the owner's request, 3 Dec 2026):* the thesis is light: the picture never moves, its lamps come up.
    - Two photographic moments: Home's seminar room (`.house-lights`), and runs lighting frame by frame (`.frame-run`, on `/team` now and on `/programs` at the roll-out). Both are scroll-driven and finished before the photograph is wholly on screen. Recorded in `DESIGN.md`, Motion.
    - The partner logo buttons use the same light (`LogoLight.tsx`).
    - **Captures:** `web/.impeccable/review/motion/{normal,reduced}/{room-lights,lamp-by-lamp,logo-button-c-suite,logo-button-k-nity}`. They come from a project Playwright script: `impeccable motion-capture` refused ("Page did not reach rest", because the ambient background never stops) and takes no scroll keys.
    - **Verdict: `ship`** in round 2 of 2. Round 1 found that a hover after the first crossing could show nothing, and that the scroll-driven crossing could freeze on the letters. Both are resolved and tested. Not checked in pixels: keyboard focus, touch devices, narrow layouts.
    - `tests/e2e/photo-motion.spec.ts` holds the budget: two motions, no clock or loop on photographs, lit when wholly on screen, and all at rest with reduced motion or without JavaScript.
- [ ] 10.5 Final `/impeccable polish` over the whole path, then re-run `/impeccable critique` on Home and `/programs`. Verify both re-run scores beat their first-run scores with no P0 or P1 left, and record both verdicts in design.md "Verdicts".
- [ ] 10.6 Final gate. Re-run `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e`, the `GITHUB_PAGES=1` build, the `@narrow` project, the byte-budget and layout-shift checks, and the `.coach__portrait` pin. Verify all green (or blockers recorded), the Pages output has no `/gg8` link and no bare `/photos/` URL, `git status` is clean for product files, and commit on `main-clean`. Then tell the owner the change is ready to archive (`/opsx:archive`).
