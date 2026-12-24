## Context

See proposal.md for the motivation. Measured on ajarin.org on 24 Dec 2026:

| Viewport | CK Song | Erry Sunarli | Sandi Benedicta |
|---|---|---|---|
| 1440 px | 473 × 539 | 473 × 539 | 473 × 592 |
| 1024 px | 371 × 422 | 371 × 422 | 371 × 463 |
| 390 px | 390 × 444 | 390 × 444 | 390 × 488 |

- Sandi's section reuses the team portrait `p-sandi`: 512 × 640 (4:5), cut from a 1086 × 1448 original. The other two are 0.878 wide to high.
- The original shows Sandi to the thighs, so a wider crop needs no new photograph.
- `build-photos.py` publishes one portrait per supplied file. Erry's two portraits come from two files; Sandi's would be two crops of one.

## Goals / Non-Goals

**Goals:** the three photographs read as one set; Sandi's section needs no styles of its own.

**Non-Goals:** changing `p-sandi`, which the team pages use; changing the other two photographs or their fades.

## Decisions

**1. A second crop, `p-sandi-coach`: x 50, y 262, 900 × 1025 of `SANDI.jpeg`.** It has the frame shape of the other two, and at 1440 px the head is about 120 px high, like theirs. Crops 960 and 1040 px wide were compared and left the head smaller than the others. Rejected: shrinking the present photograph with CSS, which keeps the close crop and makes the frame smaller than its neighbours; and widening `p-sandi`, which would break the match on `/team`.

**2. Published at 900 px.** The existing rule for portrait crops up to 1088 px (their own width) gives this with no change. The photograph is drawn at most 544 px wide on a desktop and 860 px on the widest single-column screen, so it is never enlarged.

**3. The build script gets a small table of second crops.** `sources()` adds an entry for each portrait id cut from a file that already has one: `p-sandi-coach` from `PEOPLE/SANDI.jpeg`. Rejected: copying the photograph under a second name in `Assets/`, which would put a file there the owner did not supply.

**4. Erry's fade, and no exception for Sandi.** Two fades were tried on the live page in a local browser: the shared `.coach__photo` one, and a tighter ellipse. The shared one left no box and kept more of the jacket. `.coach__photo--sandi` and the `photoClass` field, then unused, are removed. This also gives the phone layout Erry's bleed to both screen edges.

**5. Still, like the other two.** The photograph stays outside the living-photograph system: no opening through the mark, no turns, no Pause.

The preview, with CK Song and Erry as they are now, the chosen result third and the tighter fade fourth, is `CRIMSUN_POOL/match-sandi-coach-photo-size-review/preview.png`.

## Risks / Trade-offs

- [The cue card in Sandi's hand carries the words "BLACK SKY", outside the present crop] → the fade leaves them faint at the foot of the picture. Shown to the owner before release; if unwanted, the fade can start higher for this photograph.
- [The black suit on a dark stage merges into the page more than CK Song's blue one] → accepted; brightening would be retouching.
- [`build-photos.py` empties and rebuilds the whole photo folder] → it stops first if a source is missing, and task 1.2 checks that no other published file changed.

## Migration Plan

Pushing `main-clean` deploys. To roll back, revert the commit; there is no data to undo.
