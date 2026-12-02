## Why

The public CCG site is typographically strong but has no people in it. The owner has now supplied 85 real event photographs (40 CCG, 45 C-Suite), five team portraits and two partner logos, and confirmed photo consent for them. Erry singled out the CK Song portrait, which dissolves into the black ground, as the thing to keep. The site also has no testimonial section, lists only three programs although CCG now fronts two partner offerings (C-Suite Business Coaching & Golf, K-nity), and shows four of the five people the owner wants on the Team page. The bar set by Erry is that nothing may look cheap or provincial ("kampungan"), so the photos must arrive as a designed layer, not a gallery.

## What Changes

- **Photography in every public page.** All 85 event frames and the five portraits are placed, each exactly once site-wide, across Home, `/why`, `/philosophy`, `/coach`, `/programs` and its three detail pages, `/team`, `/locations`, `/contact`, and the shared enquiry band. Frames dissolve into the page ground with no box, border or card, using the recipe behind the existing `.coach__portrait`, tuned per photo from a measured edge brightness. Runs of frames form continuous strips, never grids. The hero emblem film, `/privacy`, sign-in and account pages, `/admin` and the 404 page carry no photos.
- **A photo pipeline.** A one-off script turns the originals into WebP derivatives under `web/public/photos/` with a provenance sidecar per file and no EXIF. Originals are not committed. A typed photo registry drives placement, and one prefix helper keeps URLs correct on both Hostinger and the GitHub Pages copy.
- **A testimonial section with CK Song as its lead.** Wording is drafted, but a testimonial renders publicly only when the quoted person's approval is recorded in code. Drafts show only on a staff preview.
- **Two link-out tiles in Programs.** "C-Suite Business Coaching & Golf" (to the GG8 page) and "K-nity" (to k-nity.com) follow the three catalog programs. They are partner links, not catalog offers: no detail page, price, date or venue.
- **Team.** Five portraits (CK Song, Erry Sunarli, Sandi Benedicta, JS OH, Draven Chen). Draven's row is added by an idempotent migration plus the seed, with his role line and a portfolio link.
- **Docs amended.** `PRODUCT.md`, `DESIGN.md` and the Home surface brief currently say "no photographs", "no testimonials", "exactly three public programs" and "no second logo". Each is reworded for the new, narrower rules.
- **Impeccable design pass, inside this change.** After the pages are built, `/impeccable critique`, `polish` and `animate` run on every touched surface, with a gated verdict at the end (see design.md and tasks.md, checkpoint 4).
- **Reverses standing rules (each is a decision in design.md):**
  - **BREAKING (spec)** `gg8-site` currently forbids any CCG link to GG8 TC from the navigation, the account page and the sign-in pages. This change permits exactly one: the Programs tile on `/` and `/programs`.
  - **BREAKING (test)** `web/tests/e2e/gg8.spec.ts` ("CCG pages keep their chrome and have no GG8 link") asserts zero `/gg8` links on `/`. It is amended to one on `/` and none on `/contact` and `/privacy`.
  - `PRODUCT.md` `CLARIFY-002` (photographs) is resolved for the supplied 85 frames and five portraits only. The "45 coaching-deck photographs" it names are the images embedded in `CK COACHING_2026.pptx`, a different set that stays unplaced. The C-Suite folder also has 45 files; that is a coincidence, not the same set.

## Capabilities

### New Capabilities
- `ccg-public-site`: the photographic layer of the public CCG pages (placement, framing, loading, accessibility, no personal metadata), the testimonial section and its approval gate, the Programs link-out tiles, the five-person Team section, static-export behaviour for all of it, and the limits on motion.

### Modified Capabilities
- `gg8-site`: requirement "GG8 TC pages stand apart from the CCG site" allows one outbound CCG link (the Programs tile, labelled "C-Suite Business Coaching & Golf", never "GG8 TC"), and its "CCG pages keep their URLs and look" scenario is narrowed so the photographic layer does not contradict it.

Unchanged and asserted by tests: the three-program catalog (`local-build-proof`, `staff-account-skeleton`; `/programs/internship`, `/programs/kenity`, `/programs/camp`, `/kenity`, `/camp` stay 404), and "GG8 TC stays out of the static site" (the Pages copy has no `/gg8` link, so the C-Suite tile renders without an `href` there).

## Impact

- **Code:** every `src/app/(ccg)` Persuade page, `src/components/scenes/EnquireBand.tsx`, new `src/components/{Photo,FrameRun}.tsx` and `scenes/Testimonials.tsx`, new `src/content/{photos,testimonials,partner-programs,team-media}.ts`, new dependency-free `src/lib/gg8-paths.ts`, new staff-only `/admin/testimonials`, `src/styles/site.css`, `next.config.mjs`.
- **Data:** one idempotent data migration (`20261203000000_person_draven_chen`) and the seed; no schema change. It must also reach production, because `scripts/seed-if-empty.ts` never reruns on a populated database.
- **Assets:** about 20 MB of WebP under `web/public/photos/` and `public/partners/` (hard cap 25 MB); no originals in git; a one-off build script outside `pnpm build`.
- **Tests:** new unit and Playwright coverage (placement ledger, alt rules, framing, motion budget, testimonial gate, tiles, team, Pages build); `gg8.spec.ts` amended; the `.coach__portrait` computed style pinned.
- **Docs:** `web/PRODUCT.md`, `web/DESIGN.md` (a Photography section and the authored motion), `web/.impeccable/surfaces/src-app-page-tsx.md`.
- **Dependencies:** none added. The open change `patch-dependency-vulnerabilities` is mid-flight on the lockfile and Hostinger's pnpm 11 release-age rule.
- **Workflow:** build and verification (including every Impeccable screenshot and motion capture) run on the NTFS copy, not on `G:` (exFAT cannot boot the app). Each of four checkpoints ends with `pnpm test` and `pnpm build` green and a commit on `main-clean`.

## Decisions already made by the owner (2 Dec 2026)

1. Sandi Benedicta's supplied `SANDI.jpg` is used as is; it will be replaced later (one file plus one registry entry).
2. Photo consent is confirmed for the supplied photos.
3. CK Song's team portrait is the existing `web/public/brand/ck-song.jpg`. The newly supplied `CK SONG.jpeg` was reviewed and rejected: off-camera mid-sentence, a bright amber wall and cluttered lower third that do not fall into the black ground, and about 600 px of source.
4. Draven Chen's role line: "Lead / Senior Developer · Software & Technology Engineer · Web Full Stack Engineer".
5. Every supplied image is used, spread out, in every section.
6. Erry's quality bar governs: nothing may look "kampungan". The Impeccable critique, polish and animate passes are part of this change.
7. The K-nity tile opens `https://k-nity.com` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), so visitors keep their place on the CCG site. The C-Suite tile is an internal link and opens in the same tab.

### Changed after the pilot critique (3 Dec 2026)

8. Decision 5 is narrowed: near-duplicate photographs are dropped. Seven supplied event frames are held back, each with its reason, in `web/src/content/photos-held-back.json`. Six are near-duplicates or smaller copies; the seventh, `WA0015`, is the twin of the portrait rejected in decision 3.
9. Until a testimonial is approved, one calm coaching photograph (`WA0027`) stands in the testimonial place. This replaces the 2 Dec decision to show the five testimonial frames now.
10. Photographs stay on the dark sections. Home's white vision and welcome sections are type only.
11. Decision 4 is replaced: Draven Chen's title is "Lead Developer", and the heading is "The CCG team" (this answers open question 8).
12. The event photographs with guests stay as they are, without captions: the site needs the human touch (this answers the review's question about telling team and guests apart, and keeps `C0071`).
13. Draven's portrait keeps the sunglasses. JS OH's portrait is now `OH3.jpeg`, chosen from seven new photos (this answers open question 3).
14. The C-Suite and K-nity tiles carry no description and no photograph: each is its logo as an animated button, and the partners' own sites do the talking (this answers open question 4).
15. Decision 10 is replaced: every page without photographs gets them, and Home's white vision section is filled with them too. "Make it genuinely feel alive and dynamic. Not rigid and plain like a slideshow."
16. Photographs on Home's vision and "The job of a CEO" sections, the inner pages' openings, and every section of `/philosophy` and `/why` live as a field: close-ups of people at their usual soft-edged shape, any of which can become the whole backdrop of its section (on hover, on a tap, or in turn) and then return to being one among many.
17. That motion stays formal: the photographs rise gently into place and drift very slowly, never tumbling, bouncing or jumbled. On "The job of a CEO" they frame the section rather than sit inside the ring.
18. Erry Sunarli's role is "GM Indonesia", as CCG's management-team slide gives it (slide 29 of the 2026 deck); the card mock's "Director | Executive Coach" is not used. His website is linked from his row. His description is still to be drafted and approved (task 5.4).

## Assumption to confirm

The hero emblem film is exempt from photography, and `/privacy`, sign-in, account, `/admin` and the 404 page carry none (Operate pages stay on the quiet off-white field; the legal page stays plain). Say so if any of these should carry photos.

## Open questions for the owner

1. **Testimonials.** Who are the real speakers, and will each approve their wording, name, role and any photo pairing? Until then nothing public renders.
2. **Which frames show CK Song?** `WA0015` is confirmed. The presenter at the front of `WA0038`, `WA0045` and `WA0048` looks like him; unverified. This affects testimonial alt text and pairing only.
3. **OH.** His frame has a "SILLA UNIVERSITY" sign behind him. Crop it out, or leave it?
4. **Tile copy** (drafted, owner to confirm). C-Suite: "A one-day executive experience of business training and golf." K-nity: "An official route for Indonesian families to Hanlim Arts School in Seoul."
5. **Third-party marks, loud signage and bystanders.** `S0125` (ASEAN Charity Golf sponsor boards), `S0112` (a multicolour venue sign naming a golf club, the loudest frame in the set and the likeliest to read as "kampungan"), `S0162` / `S0164` (a university gate and banner), `S0166` (a crowd of students), and `C0071` (a ceremony in traditional dress, off-theme for a coaching site; placed on `/team` only because every frame is to be used). Keep them, demote `S0112` or `C0071` to insets, or drop them? Dropping any leaves its page one frame short, which the coverage test will flag.
6. **Logos.** May the two PNGs be re-matted (their edges are speckled), or will the owner send clean originals? Confirm K-nity's pink-to-cyan neon stays inside its tile.
7. **K-nity link.** Answered 2 Dec 2026: a new tab (decision 7 above). Kept here so the numbering of the other questions does not shift.
8. **Heading.** Draven now sits under "CCG management team". Keep it, or add a "built by" line?
9. **GG8 rename.** When it happens only the `GG8_HOME` constant and the tile label change. Confirm the interim mismatch (a tile named "C-Suite Business Coaching & Golf" landing on a page titled "Grand Golf Business Training Club") is acceptable.
