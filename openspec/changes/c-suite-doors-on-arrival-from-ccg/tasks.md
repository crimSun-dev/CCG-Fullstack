## Working rules (read first)

- **Where to build.** `G:` is exFAT. Build, test and take screenshots on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`), synced from `G:\…\web` with robocopy (no mirror; exclude `node_modules`, `.next`, `GG8`, `test-results`, `.impeccable`, `.env`), and bring only product files back.
- **Commits.** One commit on `main-clean`, with no `Co-Authored-By` trailer (the owner's standing rule). Stage by path; never stage `GG8/`, `web/GG8/`, the `CCG_SWA_*` decks, `.claude/`, `.cursor/`, `.flaxeon/`, `.gemini/`, `frontend/`, `CRIMSUN_POOL/` or `openspec/changes/patch-dependency-vulnerabilities/tasks.md`. Push only when the owner says so.
- **Order.** Apply any time; archive only after `rename-gg8-to-c-suite-coaching-golf`, which introduces the `c-suite-site` capability.

## 1. The mark on press

- [x] 1.1 Wrap the C-Suite logo button's anchor in `web/src/components/PartnerTiles.tsx` in a small client island that, on an unmodified primary click (not `defaultPrevented`, no meta/ctrl/shift/alt, not a middle click), writes `sessionStorage["c-suite:enter"] = Date.now()` and lets the link proceed. It does nothing for K-nity or where the tile has no `href`. Guard the storage write with `try`, so private modes that refuse storage still navigate. Verify with a unit test of the island's click rule (which clicks mark, which don't), and that `/` and `/programs` render the same tile markup (`tests/e2e/partners.spec.ts` stays green).

## 2. Shut before first paint, open once painted

- [x] 2.1 Extend the C-Suite root layout's inline head script (`web/src/app/(c-suite)/layout.tsx`, next to `LIVE`). If `sessionStorage["c-suite:enter"]` holds a press time under 10 s old, remove it and set `document.documentElement.dataset.gate = "shut"`. In every case remove any stale mark. Also schedule a fallback that sets `data-gate="idle"` after 6 s, unless the gate has adopted the arrival. Wrap it all in `try`. Verify with an e2e check: after pressing the tile, `html[data-gate]` is `shut` on the first frame `/c-suite` paints, and the mark is gone from `sessionStorage`.
- [x] 2.2 In `web/src/components/c-suite/CSuiteGate.tsx`, change the mount effect. When it finds `data-gate="shut"` and no job, it adopts an arrival job for the current path (`closed` and `arrived` true, with the existing give-up timer) and calls `openWhenReady`, instead of forcing `idle`. It also cancels the head script's fallback. Otherwise behaviour is unchanged. Verify that the existing passage tests in `tests/e2e/c-suite.spec.ts` and `c-suite-layout.spec.ts` stay green.

## 3. Checks

- [x] 3.1 Add e2e tests to `tests/e2e/c-suite.spec.ts`, covering the spec's scenarios:
  - pressing the tile on `/programs` and on `/` gives `shut`, then `opening`, then `idle` (within the open time plus margin), and the hero is visible and clickable afterwards;
  - a direct visit, a reload after a door arrival, and Back/Forward all stay `idle` from the first frame;
  - reduced motion uses the short dim with no leaf transform;
  - with the gate prevented from mounting (blocked script), the head script's fallback clears `data-gate` within about 6 s.

  Verify that all pass twice in a row (`--repeat-each 2`).
- [x] 3.2 Capture the arrival from `/programs` at 1440 and 390 px as stepped frames (doors shut, mid-opening, open) and look at them. Confirm there is no frame of the C-Suite page uncovered before the doors, and no flash at the handover. Confirm the CCG page shows no doors before it leaves.
- [x] 3.3 Gate: `pnpm typecheck`, `pnpm test` (only the known copy-specific `lab-bridge` failure allowed), `pnpm build`, the C-Suite and partner e2e specs, and the `GITHUB_PAGES=1` build (the tile still has no `href`, and no `/c-suite` link appears). Then commit on `main-clean`, record the results under this task, and tell the owner it is ready to push.

  Results (3 Dec 2026, NTFS copy):
  - `pnpm typecheck`: clean.
  - `pnpm test`: 548 passed, 2 skipped, 1 failed — the known copy-specific `lab-bridge` "finds this repo's lab from web/".
  - `pnpm build`: passed (the only warning is the existing `office-bridge.ts` createRequire one).
  - e2e: the new arrival tests pass twice in a row (`--repeat-each 2`, 18/18 across desktop and 390 px); `c-suite.spec.ts`, `c-suite-layout.spec.ts` and `partners.spec.ts` together 54/54.
  - `GITHUB_PAGES=1` build of the pruned tree (webpack, since Turbopack refuses a linked `node_modules`): `/` and `/programs` render the C-Suite tile as a plain `<span class="logo-button">`, with no `/c-suite` link.
  - 3.2 frames: at 1440 and 390 px the CCG page shows no doors up to the last frame before it leaves; the first C-Suite frame already has the doors shut below the lintel; they hold about 0.2 s while the page hydrates, then open with the hero settling in the gap; no uncovered frame before the doors and no flash at the handover.

