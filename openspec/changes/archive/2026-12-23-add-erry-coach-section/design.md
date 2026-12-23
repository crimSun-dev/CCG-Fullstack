## Context

See proposal.md for the motivation and the wording.

- `/coach` reads CK Song's role and bio from Postgres (`isFounder`); his name, tagline and portrait are in code. People have no photo column.
- `seed-if-empty.ts` never reruns on a populated database, so new role or bio text reaches production only through a migration (precedent: `20261203020000_person_erry_role`).
- `build-photos.py` turns every image in the PEOPLE folder into a portrait whose id comes from its file name. The two new files are already there, so its next run stops on an unknown crop id after it has started deleting the published set.
- `.coach__portrait` is pinned by `framing.spec.ts`, whose locator expects exactly one match.
- The owner rejected an earlier CK Song photograph because its bright wall did not fall into the black ground. Both new photographs have bright backgrounds.

## Goals / Non-Goals

**Goals:** Erry's section reads as a sibling of CK Song's; CK Song's portrait renders exactly as before; one command still builds all photographs.

**Non-Goals:** a general "coaches" model or a photo column; new motion.

## Decisions

**1. Words: role and bio in the database, tagline in code.** This is how CK Song's are held, so staff can edit Erry's at `/admin`. `deck-copy.ts` gains a `COACH_ERRY` constant with his name and tagline, commented as coming from his site and not from the deck. The page finds him by exact name, as `team-media.ts` does. Rejected: all copy in code, which would leave `/admin` and `/team` out of step.

**2. One data-only migration, `20261223000000_person_head_of_coach_and_erry_bio`.** Two guarded updates: CK Song's role only where it is `CCG Founder`, and Erry's bio only where it is empty. `seed.ts` gets the same text, and a test compares the two so they cannot drift.

**3. Team portrait: same id, new crop.** `p-erry` is cut from the management photograph at x 284, y 490, 512 × 640. A trial contact sheet beside the other four matched head size and eye line. The published name changes from `p-erry-464` to `p-erry-512`, so no browser or CDN keeps the old picture and `photo-revisions.json` is not needed. `ERRY.jpg` goes to `photos-held-back.json` with its reason.

**4. Coach photograph: `p-erry-coach`, through the same pipeline.** It is cut at x 715, y 1590, 1500 × 1709, which is CK Song's 604:688 shape. That box holds his whole head and hands and leaves out the statue, the person behind it and the blue crate. It lives in its own `COACH_PORTRAITS` list, so the five-person `PORTRAITS` tests keep their meaning. A portrait crop wider than 1088 px is published at 640 and 1088 (twice the 544 px it is drawn at); smaller ones keep the current rule. The rule changes in `build-photos.py` and `publishedWidths()` together. Rejected: a file in `/brand`, which would skip provenance, measurement and the light budget.

**5. Layout: reuse the grid and type, not the portrait class.** Erry's section uses `coach__lead`, `coach__intro`, `coach__name`, `coach__tagline`, `coach__role` and `coach__bio`. His image uses `<Photo>` with the `frame` recipe and a new `coach__photo` class for size and placement. `frame` sets fade and dimming from the photograph's measured light, which this bright background needs and CK Song's fixed mask does not provide. `coach__photo` follows the phone rules (photograph first, full width, name rising into its faded floor) but not the −9rem desktop lift, which exists only to stand beside the page title.

**6. If the background still glows.** Judge it on screenshots. The first remedy is a longer fade and stronger dimming on `coach__photo` alone; the second is a tighter crop. Cutting him out or replacing the background is retouching, so it needs the owner's word.

   *Outcome (23 Dec 2026):* needed. With the `frame` recipe the portico showed as a soft pale box and his face was dulled. Of three fades compared, the one kept is an ellipse about him with no dimming; the crop was widened (decision 4) to give it room above his head.

## Risks / Trade-offs

- [The bright portico reads as a pale box on black] → decision 6, with screenshots shown to the owner before the push.
- [His section shows facts that are out of date; his site was last updated in 2020] → Erry confirms the wording before the push; staff can edit the description later.
- [The host keeps `.next/cache` across deploys, so old people data is served] → check the live pages after the deploy; saving any person at `/admin` refreshes them.
- [A photo rebuild re-encodes files this change does not touch] → run `--only photos` and commit only Erry's files and the measurements.
- [`framing-contrast.test.ts` uses `p-erry` as its dark-edged example] → switch it to `p-ck-song`, which measures 0.028 at the edge.

## Migration Plan

Pushing `main-clean` deploys; the build runs the migration, then builds the pages. To roll back, revert the commit. The new role and bio stay in the database and can be edited at `/admin`; the old page shows them without error.
