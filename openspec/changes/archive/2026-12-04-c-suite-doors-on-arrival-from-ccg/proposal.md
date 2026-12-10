## Why

Pressing the C-Suite logo button in CCG's Programs section (on `/` and `/programs`) jumps straight into the C-Suite home with no sense of passage. Inside the section, every move between pages already plays the carved green doors (the leaves swing shut, then open onto the next room). The owner wants the same doors to greet a visitor who arrives from CCG's button, so entering C-Suite feels like walking through its gate.

## What Changes

- A visitor who presses the C-Suite logo button on CCG's `/` or `/programs` arrives at `/c-suite` with the green doors already shut over the page; once the page has painted, the doors swing open onto it, exactly as the opening half of the C-Suite page-to-page passage does today. The home page's own entrance (the gate's layered planes) plays in the widening gap, as it does after an in-section passage.
- The doors play only for that arrival. Typing the address, a bookmark, a search result, a reload, Back and Forward, and links from anywhere else still open `/c-suite` directly, with no doors.
- The CCG page keeps its own look until it leaves: no green doors are drawn on a CCG page (owner's choice, 3 Dec 2026).
- With reduced motion the arrival uses the passage's existing reduced form (a short dim that lifts, no swing). Without JavaScript nothing changes: the button is a plain link and the page opens plainly.
- If the doors cannot open for any reason, they give way on their own after the passage's existing safety delay, so the page is never left covered.
- Nothing changes in the static GitHub Pages copy, where the C-Suite tile has no link.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `c-suite-site`: adds a requirement that a visitor arriving from CCG's C-Suite logo button enters through the opening doors, and only that arrival does. (The capability is introduced by the open change `rename-gg8-to-c-suite-coaching-golf`; archive this change after it.)

## Impact

- **Code:** the C-Suite logo button (`web/src/components/PartnerTiles.tsx`) marks the visit as it is pressed; the C-Suite root layout (`web/src/app/(c-suite)/layout.tsx`) shuts the doors before first paint when the mark is there; the gate (`web/src/components/c-suite/CSuiteGate.tsx`) opens them once the page has painted. The door artwork, timings and CSS (`web/src/styles/c-suite.css`, "the gate") are reused unchanged.
- **Tests:** end-to-end checks for the arrival (doors shut at first paint, open and idle afterwards), for direct visits and reloads (no doors), for reduced motion, and for the safety delay.
- **No** API, database, dependency or content change. CCG's own pages, motion and look are untouched apart from the button's click mark.
