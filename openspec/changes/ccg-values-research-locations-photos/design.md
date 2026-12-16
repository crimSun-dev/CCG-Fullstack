## Context

See proposal.md, "Why". The brief behind this change is
`CRIMSUN_POOL/CCG_VALUES_RESEARCH_LOCATIONS_PHOTOS_OPENSPEC_PROPOSAL_PROMPT.md`. It is untracked, so everything the
implementer needs from it is copied below. The captures are in `Assets/Changes/Part 2/`.

**Behaviour by count already exists.** It comes from `reduce-ccg-photo-rotation` (unarchived, task 5.6 open) and is
built on `stabilize-motion-across-browsers-and-devices`. A field with one photograph opens once and settles. Two
alternate (`createTurns`, tested for n = 2). Three or more are shuffled, every one once per round. Pause appears only
where a field keeps changing. Those requirements still live in `reduce-ccg-photo-rotation`'s delta. This change
relies on them as **constraints** and does not restate them. Every `motion-stability` requirement also applies
unchanged.

| Photographs | Behaviour | Pause |
|---|---|---|
| 1 | waits → opens through the mark once → settled, for the rest of that page view | no |
| 2 | alternate A, B, A, B, never the same twice running | yes |
| 3 or more | shuffled, every one once before any repeats | yes |

### What each capture shows

| Capture | On screen | Field | Frame(s) |
|---|---|---|---|
| `Screenshot 2026-12-16 194927.png` | Values: three men by a lit sign, one in an Erasmus School of Economics hoodie. Below it, Benefits: "Miracle of $1" and "Money is Meaning" | `philosophy-values`, `philosophy-benefits` | `s0102` (published as `s0102r2`); `c0038`, `c0040` |
| `Screenshot_20261216_135537_Chrome.jpg` | `/why` research on a phone: slide "수입보다 1.5 배로 잘사는 방법 / Smart Cash Flow + 1 Year Hungry Tiger" | `why-research` | `c0048` (partner `c0042`) |
| `Screenshot 2026-12-16 195436.png` | `/locations` opening: a Gangnam glass tower, a Maserati showroom sign | `locations` | `s0103` (1080×1407) |

### Photo brief after this change

| Field | Today | Becomes | Count | Behaviour |
|---|---|---|---|---|
| `philosophy-values` | `s0102` | `c0040` "Money is Meaning" | 1 | opens once, stays |
| `philosophy-benefits` | `c0038`, `c0040` | `c0038` "Miracle of $1" | 1 (was 2) | opens once, stays; Pause goes |
| `why-research` | `c0042`, `c0048` | `c0042` | 1 (was 2) | opens once, stays; Pause goes |
| `locations` | `s0103`, `n0002`, `n0003`, `n0004` | tower (new frame), `n0002`, `n0003`, `n0004` | 4 | shuffled, Pause |

After the change, `/philosophy`, `/why` and `/locations` each keep exactly one rotating field: the opening (2),
`why-forces` (6) and the opening (4). No page has two rotating fields.

### The tower source

| File | Size | Use |
|---|---|---|
| `images.jfif` | 632×316 | no: it would be enlarged 2.3× at 1440 px |
| `images (1).jfif` | 168×300 | no: a thumbnail |
| `prominence-5.gif` | 1519×760, one frame, 100 colours | **yes**, through `prominence-5.png`, a lossless master checked pixel-identical to the GIF |

`prisma/seed.ts` gives the Jakarta head office as "The Prominence, Alam Sutera Marketing Office, … Tangerang 15143,
Floor 21A". The owner confirmed on 16 Dec 2026 that CCG may use the photograph.

### What the code does today that this change runs into

| ID | Where | Fact | Consequence if ignored |
|---|---|---|---|
| R-1 | `photo-brief.test.ts` "names every file the owner supplied" | Compares each `Assets/Updated Format/CCG/<folder>` with the brief **exactly**, and `Removed Parts` with `removed[].captures`. The 11 Dec precedent mirrored the disk. | Editing the JSON alone fails wherever `Assets/` exists |
| R-2 | `build-photos.py` `CONSENT_NEW`, `NEW_ON` | One consent string and one date for every `new: true` file | The tower's sidecar would say "owner-confirmed 2026-12-04" |
| R-3 | `build-photos.py` `NEW` | New sources are read from `Updated Format/CCG/<folder>/<file>`. Other folders are globbed `*.jpg`. | The tower PNG must sit in `Office/` and be named in the brief. Check that the decoder accepts PNG. |
| R-4 | ids | `n0002`–`n0005` are taken | Tower = next free id (expected `n0006`; verify) |
| R-5 | `FIELDS.locations` label; `s0103` alt | Both describe a Seoul plaza | Rewrite (decision 4) |
| R-6 | `FIELDS["philosophy-values"]` label | "Four colleagues standing together on a city plaza" | Must describe `c0040` |
| R-7 | Main-spec signage requirement vs `photo-ledger.test.ts` | "Korean-text screens" are forbidden, yet `c0048` is live. The ledger test only blocks the protest-banner street and the five replaced course photographs. | A live violation that no test catches |
| R-8 | `living-photos.spec.ts` lines 6–8, 85–90, 162 | `/philosophy .statement--benefits` is the **rotating** fixture. Line 90 expects 2 Play buttons on `/philosophy`. | Becomes 1. Move the fixture to `/locations .page-head`. |
| R-9 | Same file, line 83 "Pause stops every field on the page" | Needs two rotating fields on one page | Rewrite to: Pause stops the rotating field, and settled photographs stay |
| R-10 | `closeups.test.ts:69` | The reach list names `s0102`, `s0103` | Replace them with the tower (side). Assert `c0040` reaches `section`. |
| R-11 | `closeups.test.ts:84` | Compares `philosophy-mission` (1) with `philosophy-benefits` (2) | No `behind` field has two afterwards. Test `layout()` for 1 and 2 ids directly. Keep the two-id layout: it is count-generic, not an orphan. |
| R-12 | `framing-contrast.test.ts:75` | Values and Benefits are measured against today's photographs | Values heading ≥ 3:1 over `c0040`. Benefits list ≥ 4.5:1 over `c0038` at the one-photo geometry. Never loosen. |
| R-13 | `single-photo.spec.ts` | Covers `/contact`, Home's vision and `/philosophy`'s single fields | Add Values, Benefits and `why-research` at 390 and 1440 px |
| R-14 | `photos-held-back.json`, `photo-revisions.json`, `frame-crops.json`, `closeup-crops.json`, `public/` | `s0102` has a frame crop, the revision `s0102r2`, a close-up crop and published files. `c0048` and `s0103` each have a close-up crop and files. | Orphans (MISTAKE-005, MERGE_CATS_DEFENDER_HISTORY) |

### Conflicts with standing law, resolved

| # | Request | Standing law | Resolution |
|---|---|---|---|
| 1 | The tower photograph is likely the building's marketing image | "Every photograph SHALL be one of the site's own real event or office photographs; none … stock" | It is a real photograph of CCG's own office building, and the owner confirmed use on 16 Dec 2026. MODIFIED requirement admits "a photograph of a building that houses a CCG office, supplied by the owner". |
| 2 | "Convert or screenshot a high-res PNG" from the JFIFs | Never enlarge a file (`reduce-ccg-photo-rotation` decision 4) | Build from the 1519 px GIF of the same tower |
| 3 | "2 or more cycle at random" | Two alternate, never the same twice running | Same thing for n = 2. No code change. |
| 4 | Benefits and Research lose Pause | Pause where a field keeps changing | They stop changing |
| 5 | `c0040` moves into Values | No photograph twice on a page | It leaves Benefits, so it appears once on `/philosophy` |

### Signage sweep (done during planning, 16 Dec 2026; report only)

Every published CCG frame was viewed on contact sheets, and suspects were zoomed. Besides `c0048` and `s0103`, these
live photographs show Korean lettering or the finger-heart gesture. **The owner chose not to remove them in this
change.** They are listed for the next round. Do not act on them here.

| Frame | Where it is live | What shows |
|---|---|---|
| `c0051` | `/programs` opening (its only photograph); Home "why" band | Bilingual slide: 자본 투자자 / 고객/정부/커뮤니티 / 종업원 |
| `c0057` | Home testimonial rows (when testimonials are shown) | Slide "제대로 미쳐야 성공한다 / Crazy Korean Song" |
| `c0002` | Home, Group Coaching row inset | Shop sign "공터영어" and a Korean "CoreValue" board |
| `n0003` | `/locations` opening | Pillar sign "홍삼볼" |
| `c0065`, `c0081` | Home testimonial rows (when testimonials are shown) | Finger-heart gestures |

## Goals / Non-Goals

**Goals:**
- Data and tests only. The field count drives behaviour, with no new flag and no motion code.
- The disk folders, the brief and the published set agree, and nothing orphaned remains.
- The removed slide and tower cannot come back unnoticed.

**Non-Goals:**
- Fixing the sweep findings above.
- Cropping `c0040` or `c0038`.
- Touching timing, keyframes or the passage.

## Decisions

1. **The brief stays the single record, and the disk follows it** (R-1). In `photo-brief.json`:
   - Values gets the `c0040` file.
   - Benefits keeps `c0038` only.
   - Research Says keeps `c0042` only.
   - Office lists the tower first (`new: true`, `file: "prominence-5.png"`, per-photo `consent` and `on`), then
     `n0002`–`n0004`.
   - `removed` gains the three 16 Dec captures, with field and frames.

   On disk:
   - **move** `WhatsApp Image 2026-12-04 at 14.06.57.jpeg` from `Benefits/` to `Values/`;
   - copy `Assets/Changes/Part 2/prominence-5.png` into `Office/`;
   - copy the three captures into `Removed Parts/`;
   - **move** the superseded `Values/…14.03.28.jpeg`, `Research Says/…14.14.46d.jpeg` and
     `Office/…2026-12-02 at 16.23.33.jpeg` to `Assets/Changes/Part 2/superseded/`.

   Never delete a supplied file. `Assets/` stays untracked.

   *Rejected:* an "amendments" list beside `folders`. It would be a second record of placement, and the test would
   stop meaning "the disk is what the owner sent".

2. **Values `c0040`, Benefits `c0038`** (owner, 16 Dec 2026).
   - The Benefits list ("growth and profitability") pairs with "Miracle of $1", and its body-text veil is already
     tuned for `c0038`.
   - Values is large type (3:1), the easier bar.
   - Set `c0040`'s focus on the slide and the speaker, so the raised phone at its lower left is not under the heading.
     If it still pulls the eye, report it to the owner; do not crop.
   - The plate and the resting photograph share one veil.

   *Rejected:* `c0038` to Values. Benefits' veil would need re-tuning for a new photograph.

3. **The tower frame** (R-2 to R-4).
   - Id: the next free id (expected `n0006`).
   - Source: `Updated Format/CCG/Office/prominence-5.png`, 1519×760, `kind: "panel"`, `page: "fields"`.
   - Consent and date become per photo in `build-photos.py`: the tower is "owner-supplied 2026-12-16; building
     photograph", and the other new frames keep "owner-confirmed 2026-12-04".
   - Close-up: centred on the tower, about x 0.28–0.45 and y 0.04–0.88, tuned by eye so the crown is whole.
   - Reach is `side`, as `s0103`'s was: about 60% of the width, away from the words, at or under 1.05× at 1440 px.
   - No enlarging and no sharpening. Compare a light denoise (≤ 0.6 px) before WebP encoding with none, and keep the
     better at 1440 px.

   *Rejected:* either JFIF.

4. **Words that describe the pictures** (R-5, R-6).
   - Tower alt: "The Prominence, the tower that houses CCG's Jakarta head office, its glass lit in blue at dusk".
   - `locations` label: "The Prominence at dusk, home of the Jakarta head office, and the office: its corridor, its
     desks and CK Hall".
   - `philosophy-values` label: `c0040`'s alt.

   Name a city here only.

5. **Hold back and delete** (R-14).
   - Add `s0102`, `c0048` and `s0103` to `photos-held-back.json` with the reason "owner, 16 Dec 2026", plus "Korean
     text on the slide" for `c0048` and "Seoul tower and signage" for `s0103`.
   - Delete their published files and close-ups.
   - Delete `s0102`'s frame crop and revision entry unless something else reads them.

   The existing "all used" checks must pass with no new exceptions.
   *Rejected:* keeping the files published "in case".

6. **A test keeps the signage fixed** (R-7). `photo-ledger.test.ts` asserts that `c0048` and `s0103` are never
   published, next to the protest-banner rule.

7. **Tests change with the rule, never loosen** (R-8 to R-13). Screenshots are taken at rest only, with the rotating
   fields masked (RULE-037, TRAP-024, FULL_STACK_TESTING / CHUNK_008).

## Risks / Trade-offs

- [The GIF's 100-colour dithering shows in the sky] → it reads as fine grain at 1× behind the veil. Compare with a light denoise at 1440 px, and never sharpen.
- [The raised phone in `c0040` draws the eye behind Values] → set its focus on the slide and the speaker, check at 390 and 1440 px, and report rather than crop.
- [Mirroring `Assets/` touches the owner's folders] → move, never delete. The superseded files go to one known folder.
- [A test loses meaning when its fixture stops rotating (R-8, R-9)] → move the fixture to a field that still rotates, and keep the assertion.
- [The sweep findings stay live] → recorded above for the owner's next round. They break the archived requirement today, as `c0048` did.

## Migration Plan

1. Build and test on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`). `G:` is exFAT, so vitest, tsc and lint
   run in place.
2. Commit each checkpoint on `main-clean`. Stage by path. No `Co-Authored-By` trailer.
3. Record the owner's go-ahead to push, then push. Pushing deploys. Check the four sections live on https://ajarin.org.
4. Rollback: revert the commits and push. The superseded supplied files are kept in `Assets/Changes/Part 2/superseded/`.
5. Archive after `reduce-ccg-photo-rotation`.
