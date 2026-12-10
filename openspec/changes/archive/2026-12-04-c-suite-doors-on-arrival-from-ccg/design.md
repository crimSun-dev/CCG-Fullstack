## Context

The C-Suite section already has page-transition doors (`web/src/components/c-suite/CSuiteGate.tsx`, CSS in `web/src/styles/c-suite.css` under "the gate"). They are driven by `html[data-gate]`, which moves through `idle → closing → shut → opening → idle`. The gate only acts on clicks on links between C-Suite pages, which are client-side navigations inside one root layout. Its timings are CLOSE 320 ms, OPEN 640 ms, an arrival delay of 180 ms (`data-gate-clear`), a safety give-up of 6 s, and short reduced-motion variants. While the gate is closing or shut, and early in opening, the home page's entrances are held (`CSuiteScroll.tsx` and the `html:is([data-gate=…])` rules), so they play as the doors part.

CCG and C-Suite have separate root layouts, so CCG's logo button (`web/src/components/PartnerTiles.tsx`, `<a href="/c-suite">`) causes a full document load of `/c-suite`. On that load the gate's mount effect sets `data-gate="idle"`, which is why no doors play today. The C-Suite root layout already runs one inline script in `<head>` before first paint (`LIVE`, which adds `cs-live`).

## Goals / Non-Goals

**Goals:**
- Play the existing opening half of the passage on a full-page arrival from CCG's button, with no flash of the page before the doors cover it.
- Reuse the existing door artwork, timings, reduced-motion form, safety give-up and entrance hold, with no new visual parts.

**Non-Goals:**
- Doors on any CCG page (the owner's choice; see proposal).
- Playing the doors for other entry routes, or changing the passage between C-Suite pages.
- Any change for visitors without JavaScript, or to the static Pages copy.

## Decisions

**1. A one-shot mark in `sessionStorage`, set by the button on press.** A small click handler on the C-Suite logo button writes a mark (`c-suite:enter` holding the press time) just before the browser follows the plain link. The handler skips the same cases the gate skips: modified or middle clicks, `defaultPrevented`, and so on. The C-Suite side honours the mark only if it is fresh (under 10 s old) and removes it at once, so the mark cannot leak into a later visit.
- *Rejected:* a query or hash marker (`/c-suite?enter`). It is visible, shareable and cacheable, and it would replay the doors for anyone who follows a copied link.
- *Rejected:* `document.referrer`. It is also set by an ordinary link from a CCG page that isn't the button, and it is stripped by some privacy settings.
- *Rejected:* doors on the CCG side, per the owner's choice.

**2. Shut before first paint, from the existing head script.** The C-Suite layout's inline `<head>` script gains a guarded check. If a fresh mark is present, it removes the mark and sets `document.documentElement.dataset.gate = "shut"` before anything paints. The existing CSS then shows the leaves closed and holds the home page's entrances, so the page is never seen uncovered first. This runs before React, so it cannot race hydration.
- *Rejected:* shutting from a React effect. It runs after first paint, so the page would flash before the doors cover it.

**3. The gate opens what it finds shut on mount.** `CSuiteGate`'s mount effect currently forces `idle`. Instead, when it finds `data-gate="shut"` with no passage under way, it adopts an arrival job for the current path, marked as already closed and arrived. Then it calls the existing `openWhenReady`, which waits two frames so the new room has painted and then plays the normal opening, including `data-gate-clear` at 180 ms. The existing safety timer covers this job too (the passage's 6 s give-up), so a stuck page still opens. Otherwise the mount behaves exactly as it does now.

**4. Reduced motion needs no new code.** The arrival goes through the same `open()` path and CSS, so a visitor who prefers reduced motion gets the existing short dim-and-lift. Without JavaScript neither the click handler nor the head script runs, so the link stays plain.

**5. The button stays a server-rendered link.** The click handler is attached by a tiny client island wrapped around the existing anchor, so the markup, the logo light, the accessibility of the tile and the GitHub Pages output (where the tile has no `href`) do not change.

## Risks / Trade-offs

- **[Stale mark]** The visitor presses the button but the navigation is cancelled, then later opens `/c-suite` another way. → The mark expires after 10 s and is removed whenever it is read.
- **[Doors stuck shut]** For example, a script error before the gate mounts would leave the doors shut. → The head script also schedules a plain fallback that clears `data-gate` after the 6 s give-up if the gate never adopts the arrival, so the page is never left covered without the gate.
- **[Back/forward cache]** Returning to `/c-suite` from the bfcache does not rerun the head script, and the gate has already left `idle` by then. → The mark was removed on first read, so no doors replay, as the spec requires.
- **[Slower first view]** The doors add about 0.64 s of motion before the home page is fully clear. → This is the same cost a passage between C-Suite pages already has, and it applies to that one arrival only.

## Migration Plan

Ship with an ordinary deploy, since there is no data or config change. Roll back by reverting the commit. A mark left in a visitor's `sessionStorage` by the new code is harmless to the old code, which never reads it.
