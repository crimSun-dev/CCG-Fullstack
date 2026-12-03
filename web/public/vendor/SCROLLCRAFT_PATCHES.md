# Patches to the vendored scrollcraft engine

`scrollcraft.js` is vendored and otherwise left as shipped. This repo carries one patch, from the
`stabilize-motion-across-browsers-and-devices` change (motion-stability, D-02). Every patched line is marked
`CCG PATCH`, and `web/tests/unit/scrollcraft-patch.test.ts` fails if a re-vendored copy loses the patch.

## Why

`mount()` added window listeners (`scroll`, `resize`, `focusin`, `pointermove`, two one-shot primes) and
started frame loops, and nothing could undo them. The home page mounts the engine on every visit, so each
client-side return to Home stacked another full set. Measured before the patch: after five Home↔`/team`
visits, 10 perpetual frame loops and 42 window listeners on `/team`, against 2 and 26 on the first visit.
The video seek loop also re-queued itself every frame for ever on pages with no video, which Home is.

## What changed

1. A `listen()` helper inside `mount()` records every window listener it adds; all six go through it.
2. An `alive` flag stops the video seek loop (`tick`), the pointer loop (`pointerTick`), the scroll read
   and the late `document.fonts.ready` layout once the instance is destroyed.
3. The seek loop starts only when the page has clips (`playheads.length`). All playheads are created
   during `mount()`, so a page without video never runs it.
4. The returned API gains `destroy()`. It removes the recorded listeners, stops the loops, disconnects
   the reveal IntersectionObserver, removes the instance from `ScrollCraft.instances`, and removes
   `sc-ready` from `<html>` when no instance is left.

`web/src/components/home/ScrollStage.tsx` calls `destroy()` when the home page unmounts.

## Re-vendoring

Re-apply the four changes above to the new copy (search for `CCG PATCH` in the old file), then run
`pnpm test:unit` (the patch test) and the D-02 e2e test in `tests/e2e/motion-stability.spec.ts`.
