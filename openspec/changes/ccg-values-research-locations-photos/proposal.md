## Why

On 16 Dec 2026 the owner asked for three photographs to leave the CCG site:
- the group photograph behind Values;
- the "Hungry Tiger" slide in `/why`'s research section, whose Korean text already breaks the archived rule against Korean-text screens;
- the Gangnam tower in the `/locations` opening.

Values takes one of the two Benefits photographs. Locations takes a photograph of The Prominence, the tower that houses the Jakarta head office.

## What Changes

**Photographs move or go** (full table in design.md, "Photo brief")
- **Values** (`/philosophy`): the "Money is Meaning" seminar photograph replaces the group photograph. The owner chose it on 16 Dec 2026.
- **Benefits** (`/philosophy`): keeps only "Miracle of $1". It stops rotating and loses its Pause.
- **What the research says** (`/why`): keeps only "Timing beats speed". The Hungry Tiger slide goes. The section stops rotating and loses its Pause.
- **Locations opening**: The Prominence at dusk replaces the Gangnam tower. It is built from the owner's 1519 px GIF through a lossless PNG master. The opening keeps four photographs, shuffled, with Pause.
- The three removed photographs (the Values group, the Hungry Tiger slide and the Seoul tower) are held back, and their published files and close-ups are deleted.

**The behaviour rule is unchanged.** One photograph opens once through the mark and stays. Two alternate. Three or more are shuffled. The count decides, so this round changes data and tests, not motion code.

**The signage rule gets a test.** A test now keeps the removed slide and the Seoul tower from being published again. The "own photographs only" sentence also admits a photograph of the building that houses a CCG office, supplied by the owner.

### Not in this change
- The opening animation, the passage, and every timing constant.
- Every other field, strip and panel, and any copy.
- Other photographs on the site that show Korean lettering or gestures. The planning sweep found some (design.md, "Signage sweep"). The owner chose on 16 Dec 2026 to leave them for a later round.

### Owner decisions (16 Dec 2026)
1. CCG may use the Prominence tower photograph.
2. "Money is Meaning" moves up to Values. "Miracle of $1" stays with Benefits.
3. Follow the brief strictly. Remove no other photographs in this change.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `ccg-public-site`: the requirement "CCG's own pages show no photograph with Korean signage" gains scenarios for the research section and the Locations opening. Its "own photographs" sentence admits the office building's photograph. A new requirement records the owner's placement of 16 Dec 2026.

## Impact

- **Content data:** `web/src/content/closeups.ts`, `photos.ts`, `photo-brief.json`, `photos-held-back.json`, `closeup-crops.json`, `frame-crops.json`, `photo-revisions.json`, `photo-measures.json`.
- **Build:** `web/scripts/build-photos.py` gets consent and date per photo. Published files under `web/public/photos/` and `web/public/closeups/` change: one frame is added and three are removed.
- **Supplied folders (untracked):** `Assets/Updated Format/CCG/{Values,Benefits,Research Says,Office,Removed Parts}` are mirrored to the brief. Superseded files move to `Assets/Changes/Part 2/superseded/`.
- **Tests:** `photo-brief.test.ts`, `photo-ledger.test.ts`, `closeups.test.ts`, `framing-contrast.test.ts`, `living-photos.spec.ts`, `single-photo.spec.ts`.
- **Docs:** `DESIGN.md` and `PRODUCT.md`.
- **Archive order:** after `reduce-ccg-photo-rotation`, whose delta requirements define the behaviour by count that this change relies on.
- **Deploy:** pushing `main-clean` deploys to ajarin.org.
