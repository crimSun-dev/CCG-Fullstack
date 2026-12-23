## Context

See proposal.md for the motivation and wording. Erry Sunarli's section (archived change `2026-12-23-add-erry-coach-section`) set the pattern: role and bio in Postgres, fixed copy in `deck-copy.ts`, a guarded data-only migration, and a photograph with a fade shaped around the person.

- `SANDI.jpg` is 531 × 531 with white bars; inside them it is 392 px wide. The published `p-sandi` is 392 × 490 and shows a white wall.
- The coach photograph's column is up to about 470 px wide at 1440, about 365 px at 1024, and the full screen on a phone.

## Goals / Non-Goals

**Goals:** Sandi's section reads as a sibling of the other two; replacing the photograph later is a small job.

**Non-Goals:** enlarging or retouching the photograph; new motion; moving CK Song's section into the shared list, because his portrait and signature differ.

## Decisions

**1. One list instead of a second copied block.** `COACH_ERRY` becomes `COACHES`, an ordered list for the people after CK Song: exact database name, optional tagline, photograph id. The page renders one section per entry whose record exists. Rejected: copying Erry's block, which would leave two to keep alike.

**2. Reuse `p-sandi`.** The team crop already holds the whole head and is as wide as the source allows, so a second file would be the same picture. No photo rebuild is needed.

**3. Never enlarged, faces in line.** The existing `--src-max` rule caps the photograph at 392 px. Erry's phone rule lifts that cap to bleed to the screen edges, so Sandi's overrides it: at most 392 px, centred. On a desktop it is centred in the photograph column, so the smaller picture sits under the middle of the ones above.

**4. A fade of its own.** `.frame`'s fade would leave the white wall as a pale box, as it did with Erry's portico. Three fades were tried on the page's black; the one chosen is: sides 22%, top 10%, floor from 62%, inside `ellipse 46% 66% at 50% 40%` (full to 20%, half at 55%, clear at the edge), at `brightness(0.88)`. The class is `coach__photo--sandi`, beside Erry's rules, which stay as they are.

**5. One data-only migration, `20261223010000_person_sandi_bio`.** It fills the description only where it is empty, as Erry's did. `seed.ts` carries the same text, and a test compares the two.

## Risks / Trade-offs

- [The photograph looks smaller or softer than the other two, most of all on phones with dense screens] → accepted by the owner for now. A replacement at least 1100 px wide needs its own crop and registry entry, as `p-erry-coach` has.
- [The section is visibly shorter than the others] → accepted: only known facts are used, and staff can add to the description at `/admin`.
- [The page heading "The coach" now covers three people] → kept, as the owner has not asked to change it; the navigation and the passage use the same name.
- [Running the browser suite in many streams exhausts memory, as it did on 23 Dec] → two streams at most.

## Migration Plan

Pushing `main-clean` deploys; the build runs the migration, then builds the pages. To roll back, revert the commit. The description stays in the database and still shows on `/team`; clear it at `/admin` if it should go.
