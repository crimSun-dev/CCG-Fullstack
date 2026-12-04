## Context

See proposal.md for why. This is how the code stands at `main-clean` @ `119eeb4`.

- A living field is a server component (`LivingPhotos`) that reads `FIELDS` in `src/content/closeups.ts` and hands close-ups to a client component (`LivingField`), which runs `createField()` in `src/lib/living-field.ts`. The nearest `[data-stage]` is the section a photograph takes over.
- Still photographs are placed by `src/content/photos.ts` (the ledger). Files are built by hand with `scripts/build-photos.py` from `Assets/`, which git ignores.
- The opening animation was corrected three times in one day for the owner's tablet (`0f58a55`, `332d41c`, `2566cae`), then measured and stabilised (`60cc04e`). It is frozen here.
- `G:` is exFAT: vitest, `tsc` and lint run in place. `next build` and Playwright run only on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`.
- Baseline on 4 Dec 2026: the seven photo and motion unit files pass (43 tests).

### Photo brief

Folders are under `Assets/Updated Format/CCG/`. All 22 supplied files were matched by image content against the files already in `Assets`: 18 are copies of originals we hold, most at 4000 px where the copy is 1280 or 1600 px. Four are new.

| Folder | Place | Photographs | Behaviour |
|---|---|---|---|
| Home | `/`, the band below "Coaching program benefits" | `c0035` (replaces `c0033`) | still |
| Vision | `/` field `vision` **and** `/philosophy` field `philosophy-vision` | `c0035`, `c0058` | alternate |
| Philosophy | `/philosophy` opening, `philosophy` | `c0070` cropped, `c0078` cropped | alternate |
| Mission | `philosophy-mission` | `c0045` | opens once |
| Purpose | `philosophy-purpose` | `c0004` (tall, 1868 px) | opens once |
| Values | `philosophy-values` | `s0102` (tall, 1024 px) | opens once |
| Benefits | new field `philosophy-benefits` | `c0038`, `c0040` | alternate |
| Research Says | `why-research` | `c0042`, `c0048` | alternate |
| Program | `programs` | `c0051` | opens once |
| Leadership Coaching | `leadership-advisory` | `c0021` | opens once |
| Group Coaching | `group-coaching` | `c0053` | opens once |
| Premium Coaching | `premium-coaching` | `c0012` (tall, 1868 px) | opens once |
| Contact Us | `contact` | new, 4000×3000 | opens once |
| Office | `locations` | `s0103` (1080×1407); new 960×1280, 1280×960, 1280×960 | shuffled turns, as today |
| Get In Touch | closing panel on Home and nine inner pages | `c0025` (tall, 1868 px) | still |
| (none) | `/why` "The forces on a CEO", `why-forces` | `s0176`, `c0094b`, `s0168`, `c0045`, `s0127`, `c0086` | untouched |

Totals: 15 fields, 28 close-ups (today 17 and 96).

- **Owner's crops**, measured in the 4000×1868 originals: `c0070` is x 47, y 0, w 3004, h 1868; `c0078` is x 0, y 0, w 2991, h 1868. They cut people off the right side. After seeing the live page the owner asked for the empty space on the right to go: `c0078` is now w 2911, so that it ends at the last person once the opening's 1.15 scale has trimmed it. `c0070` already ended there.
- **Changed pictures get new file names** (`photo-revisions.json`). The first push re-cropped `c0070` and `c0078` under their old names, so a browser that had visited before could keep showing the uncropped ones in the new layout, with a wide empty area on the right.
- `Home` and the first `Vision` file are the same file. The Group Coaching file equals `WA0054`, the small copy of `c0053`. The second Vision file equals `WA0059`, the small copy of `c0058`.

### What the owner asked to remove

The 19 files in `Removed Parts` show the live site: 15 photographs of a tablet and 4 screenshots.

| Captures | Shows | Removed |
|---|---|---|
| `140958`, `141122`, `141126` | `c0012` `c0007` `c0081b` `c0027` `c0094` | field `why` (`/why` opening) |
| `141248` | `c0078` `c0018` `c0065b` `c0025` `s0115` | the five in `why-research` |
| `141543`, `141546` | `s0131` `c0010` `c0096` `c0081` | field `why-coach` |
| `141921`, `141923` | `c0007` `c0065b` `s0176` `s0121` | the five in `leadership-advisory` |
| `141941`, `142803` | `c0086` `c0094` `s0168` | strip on `/programs/leadership-advisory` |
| `142810` | `c0096` `c0076` | strip on `/programs/group-coaching` |
| `142815` | `c0068` `c0012` `s0176` | strip on `/programs/premium-coaching` |
| `142752`, `142754`, `142820` | `c0004` `c0061` | strip on `/coach` |
| Screenshot `220735` | `c0023` `c0031` | strip in `/philosophy` Benefits |
| Screenshot `220817` | `c0053` | the photograph between sections on `/why` |
| Screenshot `234426` (sent after the push) | `c0040` `c0058` | strip on `/why`, between "The forces on a CEO" and the research section |
| Screenshot `220858` | `c0075` `c0071` `s0121` `s0118` | strip and band on `/team` |

By the owner's answers: also field `ceo` on Home, the `/locations` gallery, and the four photographs beside the `/contact` address. Removed means removed from that place: `c0004`, `c0012`, `c0025`, `c0053` and `c0078` come back where a folder puts them.

### What in the code this runs into

| ID | Where | Fact | If ignored |
|---|---|---|---|
| R-1 | `closeups.ts` `backdropOf()` | Opens only frames ≥ 1920 px wide and ≥ 1.3:1 | `c0004`, `c0012`, `s0102`, `s0103` and three new files never open |
| R-2 | `living-field.ts` | Six paths call `release()`: hold over, section not attended, field off screen, click, pointer left, Pause | A photograph that should stay goes back |
| R-3 | `due()` | Returns `takenAt + HOLD - clock` while one is up; clamped to 0 once negative | The field wakes itself for ever |
| R-4 | `take()` | Places the plate in pixels measured once | Breaks when a phone is turned |
| R-5 | `direct()` | `!still` guards automatic turns | A slow tablet never opens a single photograph |
| R-6 | `LivingField` | Reduced motion and no JavaScript show close-ups only | A lone bubble in an empty section |
| R-7 | `destroy()` | Removes every direct-child `.living__backdrop` | Deletes a server-rendered node under React |
| R-8 | `PageHead`, `head()`, `behind()` | Field required; layouts are five-tuples | No layout for 0, 1, 2 or 4 |
| R-9 | `build_closeups()`, `closeups.test.ts` | Sources found by `IMG-20261202-WA<id>.jpg` | New files cannot be built |
| R-10 | `find_folder("CCG")`, `suppliedFiles()` | Take the first `Assets/*/CCG`; a second one now exists | Right only by sort order |
| R-11 | Ledger | `s0168`, `s0176` are published only because removed strips placed them, but `why-forces` opens them | "The forces on a CEO" silently loses two |
| R-12 | `--veil` | Set for a 2.4 s hold. Estimated white-on-photo contrast at 0.72: 4.1:1 on `c0038`, 4.4:1 on `s0102` | Body text fails AA |
| R-13 | `.vision[data-stage]` | `min-height` up to 125vh, sized for twelve close-ups | About half the group is cropped away |
| R-14 | Tests | Assert more than 4 close-ups per page, two openable per field, five Pause buttons, a three-frame pool, 40 + 45 frames | They fail, or get loosened |

## Goals / Non-Goals

**Goals:**
- Behaviour comes from the number of photographs alone, with no per-page switches.
- A settled photograph is plain CSS layout: no script, timer, frame or layer hint.
- The next photo round is an edit to one data file that a test checks.

**Non-Goals:**
- Changing any keyframe or timing constant: `FIRST_TURN`, `HOLD`, `REST`, `EXIT`, `OPEN`, `POP`, `SWELL`.
- A general gallery or slideshow component.
- Restoring Home's white vision field or any other look the owner did not ask about.

**Constraint:** every `motion-stability` requirement still holds, above all "Nothing visible at first paint blinks", "Hand-offs never dim or double", "Scrolling never relayouts photographs" and "A page at rest costs nothing".

## Decisions

### 1. The brief is data

`src/content/photo-brief.json` records each folder: its place, the supplied file names, the frame each resolves to, and the owner's removals. `tests/unit/photo-brief.test.ts` asserts that `FIELDS`, the closing panel and Home's band match it, and that no removed field or strip exists.
*Rejected:* editing `FIELDS` alone. The matching done for this change would be lost.

### 2. Build from originals, with one crop record

The 18 matched photographs are built from the December originals. `src/content/frame-crops.json` holds the two owner crops in source pixels; `build-photos.py` applies them and `photos.ts` takes its width and height from them, so no uncropped copy is published anywhere. `focal` and the close-up crop of those two are measured again inside the crop.

The four new files get ids `n0001` (Contact Us) and `n0002` to `n0004` (Office), with their source path stated in the ledger. Close-up sources come from the ledger instead of a file-name pattern (R-9). Both folder lookups name the December download folders by prefix and fail loudly if one is missing (R-10). Consent is recorded as confirmed by the owner on 4 Dec 2026.
*Rejected:* publishing the supplied copies (1280 px behind a 1440 px section). *Rejected:* separate crop numbers in Python and TypeScript, which drift.

### 3. One photograph: open, hand off, stay

A one-photograph field has three states: `waiting`, `opening`, `settled`. They are one variable, not more booleans beside `taken`, `byHand`, `still` and `paused`.

- **The resting photograph** is rendered by the server as `.living__rest`, a direct child of the stage, returned by `LivingPhotos` beside `LivingField`. It shares the backdrop's inset, mask and veil rules, and its image has `object-fit: cover`, the same focus and the same `scale(1.15)` as the plate's end state. It does not carry the class `living__backdrop` (R-7).
- **CSS decides at first paint.** Under `prefers-reduced-motion: reduce` or `scripting: none`, `.living__rest` shows, the close-up is hidden and the text takes its over-photograph colours. Otherwise `.living__rest` has `visibility: hidden`. No script decides it, so nothing can flash (R-6).
- **Opening** uses the existing `take()` and triggers: 0.5 s after the field starts, section across the middle of the screen, 0.6 s clear of a scroll; or a hover or tap sooner. A single photograph also opens once its whole section is on screen, because in a very tall window a page opening sits above the middle.
- **Hand-off.** When the plate's animation finishes, decode the resting image, show it beneath the plate, and remove the plate in the next frame. Both show the same pixels, so the swap is invisible. The stage keeps `is-taken`.
- **Settled** ignores all six release paths (R-2). The field then drops its listeners, observers and frame loop, and `due()` is never asked again (R-3). Layout is CSS from here, so turning the device just works (R-4).
- **Edges.** Scrolling away mid-opening finishes straight to settled. Leaving before it starts keeps waiting. A `still` device opens once with the existing plain swell (R-5). Pause on the page does not affect a settled photograph and holds a waiting one until Play. A failed download leaves the close-up and retries at the existing interval. If motion preference changes, `destroy()` runs and CSS shows the right state.

*Rejected:* `HOLD = Infinity`: five release paths, the wake loop and the pixel layout remain. *Rejected:* keeping the animated plate: it pins a GPU layer of up to twice the section for the whole visit.

### 4. Two photographs need no engine change

`createTurns` already alternates strictly for two (`living-turns.test.ts`, n = 2). The work is layout and making both photographs able to open.

### 5. Any supplied photograph can open

`backdropOf()` stops testing size and shape. A frame can open if the ledger says it is published for fields.
- Tall frames used in fields are also published at 1440 px and at source width where the source is larger (`c0004`, `c0012`: 1868 px). Files are never enlarged.
- A frame whose largest file is under 1600 px (`s0102`, `s0103`, `n0002` to `n0004`), or that is taller than wide (`c0004`, `c0012`), is marked `reach: "side"`. Found in the first screenshots: across a whole wide section a tall frame shows a narrow slice, and CK Song's face stood behind the words "Premium Coaching" for good. Where words and photographs stand side by side, its backdrop and resting box cover about 60% of the section on the side away from the words, with a static mask on the inner edge. At 1440 px the enlargement, including the 1.15 scale, is 0.78 to 1.03. Filling the section would need 1.29 to 1.72. Where the section stacks, see the next point.
- On one column, a single photograph keeps to the band its close-up was in and fades out behind the nearest words, and every page opening does the same. Also found in the screenshots: filling the whole column put the people in Premium, Purpose and Values behind the text.
- `take()` measures whatever layer it is given, so this is one attribute and CSS insets. `PLATE_BUDGET` still applies.
- `why-forces` keeps opening exactly what it opens today. `c0086` and `c0094` stay close-ups only.

*Rejected:* stretching small photographs, because the softness would now be permanent. *Rejected:* leaving them as bubbles, which breaks the owner's rule.

### 6. Layouts by count

- **Size follows the count** (owner, 4 Dec). The layout is chosen by the number of ids. One: a single close-up about two thirds of the free side's width, centred. Two: an offset pair, together filling most of the free side. Four: larger than today's five. Each step down in count makes every close-up larger at every width, and none lies on the words. A cap on height keeps a tall close-up inside its field. The soft edge of one or two large close-ups is 5% of their width, not 13%: at that size 13% faded out whoever stood at the side.
- Larger close-ups need larger files: they are published at 240, 480 and 960 px, or at the crop's own width where it is under 960. None is drawn wider than its largest file at 1440 px.
- `PageHead` takes an optional `field`. Without one the title uses the full width and the height falls to its content (`/why`).
- `why-coach` becomes a plain section. The benefits section of `/philosophy` becomes a `LivingSection` with words on the left, alternating with Values on the right.
- Home's "The job of a CEO" loses its photo bands of padding. Home's vision section drops from up to 125vh to about the height of a `/philosophy` section, so most of the group shows (R-13).
- Phone padding reserved for rows of close-ups shrinks to what one or two need.

### 7. Veils for permanent reading

Each field's veil is set so text meets AA against the photograph's `p95Luma` at the words' real place on the gradient: 4.5:1 for body, 3:1 for large. `lib/framing.ts` gains a helper for this, and `framing-contrast.test.ts` covers every photograph that can open behind words, reading the veil stops from the stylesheet so test and page cannot drift. The plate and `.living__rest` use the same veil.
*Rejected:* darkening the photographs themselves, which would dull the part away from the words.

### 8. One closing panel photograph

A constant `ENQUIRE_FRAME` (`c0025`) replaces the three-frame pool, `BAND_ROUTES`, `enquireFrameFor()` and Home's `close` section. `EnquireBand` loses its `page` prop. The alt text is "Four colleagues in dark clothes standing together on a Seoul street". The frame is very tall in a wide panel, so its focus is set on the faces. Its `TEXT_OVER` entry replaces the four old ones.

### 9. The ledger

`page: "fields"` marks frames published only to open in fields. Expected result, to be confirmed by the ledger test:

| Kind | Frames |
|---|---|
| Still place (27) | Home `c0051` `c0007` `c0002` `c0021` `c0027` `c0035`, and with testimonials `c0038` `c0057` `c0065` `c0081` `c0070`; closing panel `c0025`; the 15 C-Suite frames |
| Fields only (17) | `c0004` `c0012` `c0040` `c0042` `c0045` `c0048` `c0053` `c0058` `c0078` `s0102` `s0103` `s0168` `s0176` `n0001` to `n0004` |
| Held back (45) | the 14 held today less `c0025` `c0035` `c0048`, plus `c0010` `c0018` `c0023` `c0031` `c0033` `c0061` `c0063` `c0068` `c0071` `c0075` `c0076` `c0086` `c0094` `c0096` `s0101` `s0104` `s0110` `s0113` `s0116` `s0117` `s0118` `s0121` `s0123` `s0134` `s0137` `s0157` `s0159` `s0161` `s0162` `s0164` `s0166` `s0170` `s0172` `s0174` |

Reasons name the owner's 4 Dec instruction, or "near-duplicate of WA0035" for `c0033`. For `c0086` and `c0094` the reason says their faces stay in the close-ups, which the existing test looks for.

### 10. Conflicts with earlier rules

| Request | Earlier rule | Resolution |
|---|---|---|
| Sections with no photographs | Every opening and every section of `/philosophy` and `/why` has a field | Requirement modified; the owner's newer instruction wins |
| One photograph in several places | Each frame is placed exactly once | At most one still place; fields may reuse it, as they already did |
| `c0025` in the panel on `/programs` | Removed from `/programs` on 3 Dec | That was a strip below the partner tiles. The panel was always there. |
| `c0035` twice on Home | No repeats | The owner put the same file in both folders. The vision field and the benefits band are far apart. |
| `c0042` in research and in the strip above it | No repeats side by side | It left the strip. The owner then removed the strip itself. |
| Pause on every page with a field | Same | Pause only where something keeps changing |

### 11. Delete what is orphaned

`FrameScatter` and its styles and drift keyframes, `FrameRun` with its styles and its light (once the last strip went), the `ceo` field, `rows: "always"`, the band pool, unused `RUNS`, unused close-up crops and files, `.page-gallery`, `.contact__frames`, `.statement__beside` and any other selector with no user left. A removed feature that leaves its code behind is a mistake already on record from an earlier project.

## Risks / Trade-offs

- [The hand-off shows as a jump in size, colour or sharpness] → Same box, focus, scale and veil for both; both use `sizes="100vw"`, so the browser picks the same file. The motion probe samples the frames around the swap in three engines.
- [A single photograph never opens for someone who keeps scrolling] → The close-up is a valid resting picture, and the opening runs as soon as they stop.
- [A wide group photograph on a tall phone section shows only a few people] → Shorter phone sections and a focus on the main person. The close-up shows more of them first.
- [Very tall photographs (`c0004`, `c0012`, `c0025`) show a narrow slice on a wide screen] → Focus set on faces; a focal-region check at 390, 1024 and 1440 px.
- [Rebuilding photographs rewrites unrelated files] → Review the diff; only expected ids may change. If the encoder output differs across the board, rebuild only the affected ids.
- [Tall, wide files make a page heavy on high-density phones] → An intermediate 1440 px width. Existing budgets (1.2 MB at 390 px, 3.5 MB at 1440 px) stay enforced.
- [The push happens without a review stop, at the owner's request] → All checks, screenshots and a self-review come first. The change is a few commits that revert cleanly.

## Migration Plan

1. Work in checkpoints, one commit each, on `main-clean`. Stage by path: the working tree holds unrelated files.
2. Verify on the NTFS copy.
3. Push to `main-clean`, which deploys to Hostinger. There is no database or environment change.
4. Check the live pages. The owner looks at them on their tablet.
5. Rollback: revert this change's commits and push. The old photographs return from git, since published files are tracked.
