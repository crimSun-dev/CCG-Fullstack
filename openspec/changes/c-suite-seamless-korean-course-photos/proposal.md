## Why

The C-Suite photographs sit in thin boxes while CCG's dissolve into the page, and six of them show people or places the owner no longer wants there. On 4 Dec 2026 the owner supplied photographs of Korean golf courses to replace them, and asked for the seamless edge and for an opening of their own, in the spirit of CCG's but without its blue C.

## What Changes

**Six photographs are replaced with Korean courses** (full table in design.md, "Photo brief")
- Home, "Why convene this group?": a pond and hillside. The row of three below it becomes one hole played: the tee, the fairway, the cup.
- Program: a striped fairway in the opening, and the far side of the pond beside the masterclass.
- Each is cut from the 4000 px original for its own slot, so it is sharp on high-density screens. Nothing is enlarged or generated.

**Photographs without a frame lose their edge**
- They fade into the section's green on all four sides, longer where a side is bright. Hairlines and padding go.
- This covers every C-Suite photograph except the two membership listings, the course-map cards (the same gold frame) and the gate (it fills the screen).
- On phones the row of three stacks in one column.

**The six open with "the shot"**
- A fine gold line follows a ball across the green. Where it lands, the view opens outward and stays. Once per page view.
- With reduced motion, without JavaScript, or if a script fails, the photographs are simply there.

**The photo build stops before it can lose photographs**
- The seven Korean originals were moved out of the folder the build reads. Its next run would delete four photographs the site shows today and not rebuild them, and one unit test already fails. The originals are copied back, and the build refuses to start when a source is missing.

**Clean-up:** the five photographs that leave the site (`s0107`, `s0115`, `s0129`, `s0131`, `s0141`) are held back with the reason, and their files and styles are deleted.

### Not in this change
- The photographs in Learn / Connect / Play, On the course, The guest experience, both membership listings, the gate and the sign-in page.
- The doors, the sideways pan, the course map, and any copy, type, colour or CCG page.

### Owner decisions (4 Dec 2026)
1. Seamless borders like CCG's, on every photograph that has no frame: "every photo except membership one".
2. Replace the photographs in the four captures, and the program images, with the Korean courses. Keep On the course and The guest experience.
3. Keep Learn / Connect / Play and the membership images the same.
4. An animation similar to CCG's without the C logo, suited to the motif. Use impeccable critique, animate and polish.

### Owner decisions after the critique (5 Dec 2026)
- The row of three is captioned with the closing's own words, Concept · Discussion · Co-creation.
- One line under the first course photograph on Home and on Program: "Course photographs: Korea. Venue to be confirmed."
- Polish covers fixes that add no new words. Program is not rebuilt around the route.

### Assumptions (asked on 4 Dec, not answered; each is small to reverse)
1. **The site shows no club name.** `WA0149`, a hole marker that reads "Oak Valley", stays out. If the owner allows it, it takes the masterclass slot: one entry in the view record.
2. **Learn / Connect / Play keep their photographs, cards and pan**, and only the photograph's own edge softens, inside the card.
3. **The sign-in photograph dissolves** and loses its two gold outlines, because only membership was named as the exception.
4. **The owner approves before the push.** The standing "push when finished" was given for the CCG photographs.

**Answered on 5 Dec 2026, all as assumed:** WA0149 stays off; the softened pillar photographs and the dissolving sign-in photograph are both right; and the owner approved the push to `main-clean`.

`WA0157` is not used under any assumption: it is a Seoul street with protest banners against a named company and its chief executive.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `c-suite-site`: where supplied frames may stand, how unframed photographs meet the page, the opening of the course photographs, and their sharpness. The photograph requirement it modifies is introduced by `rename-gg8-to-c-suite-coaching-golf`.
- `ccg-public-site`: one rule in the photo ledger. A C-Suite frame may have more than one still place. The requirement's current text is in `reduce-ccg-photo-rotation`.

**Archive order:** `update-ccg-site-photos-testimonials-programs`, `rename-gg8-to-c-suite-coaching-golf`, `reduce-ccg-photo-rotation`, then this change.

`motion-stability` (from `stabilize-motion-across-browsers-and-devices`) is a constraint here, not a delta.

## Impact

- **Code (`web/`):** `src/app/(c-suite)/c-suite/` (`page.tsx`, `program/page.tsx`, `sign-in/page.tsx`), `src/components/c-suite/` (`media.tsx`, `CSuiteScroll.tsx`, a new view and its trigger), `src/content/` (`photos.ts`, `photos-held-back.json`, `photo-measures.json`, `photo-revisions.json`, new `c-suite-views.json`), `src/styles/c-suite.css`, `scripts/build-photos.py`.
- **Published files:** eight views are added under `public/photos`; the whole files of eight frames go. The set stays under its 25 MB limit (about 14 MB today).
- **Tests:** the ledger, sidecar, C-Suite photo, C-Suite layout and motion suites. Some encode the old rules and are rewritten to the new ones.
- **Outside git:** the seven originals are copied back into the December folder under `Assets/`. The owner's "Korean Golf" folder is left as it is.
- **Docs:** DESIGN.md, PRODUCT.md and `scrollcraft/builds/c-suite-home/BRIEF.md`.
- **Other open changes:** the open review of `s0107` (a club's sign) in `rename-gg8-to-c-suite-coaching-golf` 4.4 is settled, because that photograph leaves. Its critique and polish tasks (5.3, 5.4) cover the same pages and are best done on this result.
- **No change** to APIs, databases, dependencies or environment variables.
