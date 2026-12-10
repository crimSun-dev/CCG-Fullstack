## Context

See proposal.md for why. The passage is `web/src/components/c-suite/CSuiteGate.tsx` and the "the gate" section of `web/src/styles/c-suite.css`. `html[data-gate]` moves through `idle → closing (320 ms) → shut → opening (640 ms) → idle`. `data-gate-clear` is set 180 ms into the opening, and the arrival entrances are held until then. Reduced motion uses 160 and 220 ms. There is a 6 s give-up. The gate opens two frames after the new page has arrived. The arrival from CCG's button is shut by the head script before first paint (`lib/c-suite-arrival.ts`), and the gate adopts that job on mount.

Things outside the gate that read the phase or the picture:
- `lib/course-shots.ts` (`ARRIVAL_WAIT = 900`) and `lib/c-suite-doors.ts` (`whenDoorsOpen`), through `data-gate` and `data-gate-clear`.
- `tests/e2e/c-suite.spec.ts`: `watchGate` records `.cs-gate__leaf`'s display, and `expectOpenAndUsable` checks `.cs-gate` with `elementFromPoint`.
- `tests/e2e/course-shots.spec.ts`: no mask on `.cs-gate, .cs-gate *`.
- `tests/e2e/motion-stability.spec.ts`: the D-20 timings.
- `tests/unit/motion-lint.test.ts`: transform and opacity only.

`tests/unit/c-suite-gate-coverage.test.ts` is about the pages' **auth** gates. It is not the passage and is not touched.

The project's motion law (`web/DESIGN.md`, "How motion is drawn"): animate only `transform` and `opacity`; never `clip-path`, a mask, a filter, or a size or position property. Holes are made the way the course shot makes them: a radial-gradient sheet grown by `scale`.

`G:` is exFAT. Vitest, `tsc` and lint run there; `next build`, Playwright and motion captures run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`).

**Owner decisions (recorded 10 December 2026, task 1.2).** ERRY chose direction A, "Hole out", from `CRIMSUN_POOL/c-suite-golf-gate-prototype/prototype.html`. Only the passage changes (Q-2), and the flag shows the page's name only (Q-3). The spec is written so it would hold for B or C as well: golf, no ornament, the destination named.

## Goals / Non-Goals

**Goals:**
- A passage that reads as golf to a stranger at a glance, in the section's forest and gold, with no part of the wedding-card format.
- The same verb as the course photographs: the ball lands and the view opens.
- The destination named while the page loads.
- No change to anything that depends on the passage's phases or timings.

**Non-Goals:**
- The home hero's lattice screens and teak-doors photograph, the phone menu's carving, the sign-in "gate". ERRY kept them (Q-2); changing them would be its own change.
- New timings, a new phase, or a new attribute on `<html>`.
- Any change to the head script, the arrival mark or `PartnerTiles.tsx`.

## Decisions

**1. Remove every part of the wedding-card format.** The two leaves, the lattice, the stepped gilt frames, the shade and the seam flare all go. `Lattice.tsx` stays for the hero and the menu.
- *Rejected:* keeping the doors with a golf texture. The gatefold format, not the pattern, is what reads as an invitation.

**2. The picture: "Hole out" (direction A).** Every part sits inside the existing `.cs-gate` root, which gets `container-type: size` so that the cup can be placed in `cqw`/`cqh`.
- `.cs-gate__sheet` is the hole.
  - It is an `80vmax` square centred on the cup. Its background is `radial-gradient(circle, transparent 0.73vmax, rgb(2 29 22 / 0.7) 0.78vmax, var(--cs-forest) 0.92vmax)`: a soft dark feather at the hole's edge, and no gold (decision 6).
  - It is only ever scaled.
- `.cs-gate__green` is the shut picture, and it is opaque.
  - A forest gradient with faint mown stripes (a static `repeating-linear-gradient`).
  - An inline SVG in `#e2a843` hairline: the green's edge, three dashed contour rings and three break arrows.
  - The cup: an ellipse, 4.4 × 1.76 vmax, at 50% across and 56% down, black to `--cs-deep`, with a 1 px `--cs-line` rim.
  - The pin: a 2 px ivory staff, `min(30cqh, 260px)` tall, with a gold flag: a box holding the label as HTML text, and a swallowtail drawn as a static SVG background on its `::after`. There is no `clip-path`.
- `.cs-gate__ball` is 14 px ivory with a soft shadow, 26 cqw left of the cup. `.cs-gate__ring` is a 1.5 px gold ellipse drawn at the cup's own size, so it is never magnified far.
- *Rejected:*
  - A full-bleed golf photograph as the cover: heavy on the arrival's first paint, and the photographs already have their own shot.
  - A golfer or club illustration: literal rather than expressive.
  - An iris drawn with a mask or `clip-path`: project law, decision 9.
- *Alternatives held for ERRY:*
  - B: eight mown stripes (five at ≤ 640 px), laid alternately from top and bottom and mown away the same way, with a small pin and the page's name.
  - C: a yardage-book page with the hole drawn in gold line, which slides up to cover and lifts away; a ball flies from tee to green.
  - Both are in the prototype with their timings.

**3. The label.**
- On click, the gate sets the label from the section's nav using the same "current page" match as `CSuiteNav`. That match moves into one shared helper rather than being copied.
- The server-rendered label is "Home", which is what the arrival from CCG shows.
- A path with no nav entry shows the pennant with no text.
- The label keeps the page the link named. On a redirect (Apply → sign-in), the pin has lifted away before any of the sign-in page is uncovered, as the spec requires.
- *Rejected:* setting the label in the head script for the arrival. It always lands on Home, so a static default is enough, and the head script stays untouched.

**4. Timings inside the existing ones.** All times are in ms.

| Phase | Part | When | Motion | Easing |
|---|---|---|---|---|
| closing | sheet | 0–320 | `scale(80)` → `scale(3, 1.2)`; the hole meets the cup's ellipse exactly | `cubic-bezier(0.33, 0.45, 0.5, 1)` |
| shut | green | at once | shown complete (decision 5) | — |
| opening | pin | 0–170 | `translateY(-28px)` and fades out | `cubic-bezier(0.5, 0, 0.75, 0)` |
| opening | putter | 0–200 | `rotate(back)` → `rotate(0)` at 100 (the strike) → `rotate(through)`; held until the green lifts (decision 12) | in `cubic-bezier(0.45, 0, 0.8, 0.4)`, out `cubic-bezier(0.2, 0.6, 0.35, 1)` |
| opening | ball | 100–250 | rolls to the cup by 228, then `scale(0.45)` and fades | roll `cubic-bezier(0.33, 0.66, 0.6, 0.94)`, drop `cubic-bezier(0.5, 0, 1, 1)` |
| opening | ring | 240–440 | `scale(1)` → `scale(3)`, in and out | `cubic-bezier(0.2, 0.6, 0.3, 1)` |
| opening | green | at 260 | lifts with a 1 ms `visibility` step | — |
| opening | sheet | 260–720 | `scale(3, 1.2)` → `scale(100)` | `cubic-bezier(0.6, 0.05, 0.6, 0.8)` |

- The hole rounds as it widens, as if the view drops into the cup.
- The sheet's curve starts slowly, so the cup is seen to widen: at 1440 px, about four frames show the hole between 66 and 300 px wide. It then clears the heading by about 480 ms and every corner by about 545 ms. The course shot's curve was tried first. It starts at full speed, and the hole was 640 px wide in its first frame (motion review, round 1).
- The green lifts with `visibility`, not opacity: an opacity animation over its parts cost the compositor one more offscreen pass in every frame.
- The ring is gone by 370 ms, before the new page's heading can be read through the hole. A longer ring was left floating over the page after the hole had passed it (motion review, round 1).
- `will-change: transform` is set on the sheet only while `data-gate` is `closing` or `opening`.

**5. The shut picture has no entrance.** The arrival from CCG opens two frames after hydration, at a moment that cannot be known. An entrance inside the shut picture (the prototype's first pin rose into place) would be cut off and jump. Everything in the green is there the instant the hole meets the cup.

**6. The hole's edge.** Without an edge, the hole was nearly invisible over a forest page in the prototype: the course shot gets its contrast from photographs, and a C-Suite page is mostly forest. The prototype's answer was a gold band inside the sheet's gradient. In the real passage that band failed: the layer is drawn at its small size and magnified up to a hundred times, so a hairline band broke into beads, and a wider one became a stepped gold halo close to the flare the owner rejected (motion review, rounds 1 and 2). The edge is now a soft dark feather, low enough in contrast that magnification does not show. The gold moved to the ring, which is drawn at the cup's size and never scales past 3×.

**7. Reduced motion.** Every new part is `display: none`. The existing `.cs-gate::before` dim does the 160/220 ms dim and lift. In normal motion `::before` is not drawn, because the green and the sheet are opaque.

**8. Spec shape.**
- `c-suite-site`'s arrival requirement is REMOVED and ADDED again as "…opens through the passage". OpenSpec's MODIFIED block cannot rename the scenarios it keeps ("The doors play once per press"), and the validator refuses to drop them.
- A new requirement covers the passage between pages.
- The redirect and Back rules stay where they are: `motion-stability`'s pending requirement in `stabilize-motion-across-browsers-and-devices`, which is reworded from "doors" to "passage" in place.
- The same in-place rewording applies to two pending `c-suite-site` deltas: `rename-gg8-to-c-suite-coaching-golf`'s scenario "The doors carry no logo", and `c-suite-seamless-korean-course-photos`'s Program opening "only as the doors part".
- Each of those changes gets one line in its own `design.md` recording that the edit came from this change.
- *Rejected:* restating the redirect and Back rules here, which would leave two homes for one rule.

**9. Motion material is the project's, not `/impeccable animate`'s.**
- `animate` offers masks, clip paths, filters and blur as reveal material. Here only transform, opacity and the existing discrete `visibility` are used.
- There is no mask or `clip-path` on any `.cs-gate` part, static or animated. The pennant is SVG.
- There is no `stroke-dashoffset` (motion-lint does not catch it).
- The project rule wins because it is the more specific one, and `animate` itself says to start from the existing motion language.

**10. Workflow.**
- `/impeccable animate` takes this motion plan:
  - focal moment: the opening out of the cup;
  - continuity: a cup that never moves;
  - feedback: the closing starts on the click, and the flag names the page;
  - budget: at most four layers, only during a passage;
  - reduced motion: the dim and lift.
- Its captures (normal and reduced, the passage and the arrival) go to a fresh `impeccable-motion-reviewer`, for two rounds at most.
- `/impeccable polish` then refines A without redesigning it. If the concept is wrong, it stops and says so.

**11. The phases follow the animations, not the clock (owner's decision, 10 December 2026, after the motion review).**
- The motion review found two timing faults, both measured at the same size in the old doors:
  - `data-gate-clear` fired 65–95 ms before the green lifted on screen, so the first part of the new page's entrance played out of sight;
  - with reduced motion, `idle` cut the dim's lift short, so its last third went in one frame.
- The cause: the gate's timers start when the phase is written, while the CSS animations start when a busy main thread first styles the page, up to about 100 ms later.
- The owner chose to fix it in this change. The gate now releases `data-gate-clear` on the green's `cs-green-lift` `animationend`, and goes `idle` on the hole's `cs-cup-open` `animationend` (with reduced motion, on the dim's `cs-gate-dim` `animationend` from `::before`).
- The timers stay only as a fallback, for when an animation never reports its end:
  - the clear at 180 + 250 ms;
  - `idle` at 640 + 400 ms (reduced: 220 + 300 ms).
- The phase names, the attributes, the nominal timings, the give-up and the two frames before opening are unchanged. This supersedes "do not change the timers" in tasks.md for these two moments only.
- *Rejected:* leaving the timers and splitting the fix into its own change. It was the owner's call, and they chose this change.

**12. A putter strikes the ball (added 10 Dec 2026, owner's request after the first push).** The owner asked for a golf club that swings the ball, which the passage did not have.
- The putter hangs from the hands, so it turns about the top of its shaft: at `rotate(0)` its head rests 2 px behind the ball. While the green waits it is held at the top of its backstroke, so the shut picture is still complete at once (decision 5): it has no entrance.
- On opening it swings down, speeding up, to strike the ball at 100 ms, follows through, slowing (a little slower out of the strike than into it, as a putter is at impact), and holds until the green lifts. It sits inside the green, so it leaves with the green's visibility step and has no opacity animation of its own.
- The ball leaves at contact and slows evenly into the cup, as a putt dies at the hole, then drops in, gone by 250 ms. A sharper ease-out covered the putt in a third of the time and left the ball creeping at the lip until the green lifted over it (filmed at 390 px).
- The swing is sized with the width (container queries: 8°/−6° under 560 px, 15°/−11°, and from 1280 px 19°/−20°, a full follow-through). The putt is a share of the width and the shaft is not, so a fixed swing pushed the ball along at 390 px and fired it off at three times the head's speed at 1440 (motion review, round 1). Sized, the ball leaves at about 1.5 to 2.3 times the head's speed.
- The opening grows from 640 to 720 ms and the clear moves from 180 to 260 ms, so the stroke and the drop finish before the green lifts. The closing, the hole's 460 ms curve, reduced motion and the give-up are unchanged. Every passage is about 80 ms longer; the motion review accepted that and asked that no more be added.
- *Rejected:* swinging during `shut`, which has no known length and would be cut off by the arrival's early open; and squeezing the stroke into the old 180 ms, which left three frames for the downswing.

## Risks / Trade-offs

- [Two hole-reveals in a second on Program: the passage, then Program's first course shot] → `ARRIVAL_WAIT` (900 ms) already separates them into two beats. If ERRY finds it repetitive, direction B has no hole.
- [A scaled gradient goes soft at large scale] → The edge is meant to be soft. By the time the softness shows, the lip is past the screen's corners.
- [Layer cost on the owner's Samsung tablet] → Four layers at most, only during a passage, with `will-change` only while moving. The existing motion probe checks the layer limit and paint per frame. Real-device checking is in task 5.5.
- [The flag is too long or clips on a phone, or at 200% zoom] → "Membership" fits at 390 px in the prototype. Polish checks zoom, and the pennant grows with its text.
- [A slow page leaves the shut picture up for seconds] → It is a still, truthful picture of where the visitor is going. The 6 s give-up is unchanged.
- [Other open changes say "doors"] → They are reworded in place (decision 8), and each records the edit.
- [The base spec is untracked (S-1)] → Commit the pending archive of `c-suite-doors-on-arrival-from-ccg` first, after asking the owner (task 0.1).

## Migration Plan

An ordinary deploy: there is no data or config change. Push to `main-clean` only after ERRY has seen the captures. Then watch `https://ajarin.org/c-suite` and two passages there (deploy logs are not reachable, so the live page is the proof), at phone width too. Roll back by reverting the change's commits. The phase attributes, the arrival mark and the head script are unchanged, so a page loaded before the deploy keeps working.
