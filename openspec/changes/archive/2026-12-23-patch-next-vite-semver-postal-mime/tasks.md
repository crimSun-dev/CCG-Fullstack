Builds and Playwright run on the NTFS copy (`C:\Users\Draven Chen\src\ccg-public-web`), synced by file from `git status`, never `.env`. Do not run `pnpm build` there with its own `.env`: it migrates whatever `DATABASE_URL` names, so point it at the test databases. Commit messages have no `Co-Authored-By` trailer. Pushing `main-clean` deploys.

## 1. Versions

- [x] 1.1 In `web/package.json` set `next` to `16.5.3` and add `"vite": "8.3.7"` to `devDependencies`. Verify `git diff` shows only those two lines.
- [x] 1.2 In `web/pnpm-workspace.yaml` add the `semver` and `postal-mime` overrides (design, decision 3), each with a comment naming its advisories and parent. Verify the four existing overrides, `nodeLinker` and `allowBuilds` are unchanged.
- [x] 1.3 In a scratch copy of the three files, run `npx pnpm@11 install --lockfile-only --ignore-scripts`, remove the added `libc:` lines (design, decision 4) and copy the lockfile back. Verify it holds only `next` 16.5.3, `vite` 8.3.7, `semver` 7.8.6 and `postal-mime` 4.2.1, and that `prisma`, `react`, `resend` and `vitest` have not moved.
  - *Notes (23 Dec 2026):* resolved with pnpm 11.29.1; 35 `libc:` lines removed. The four packages are at their target versions; `prisma` 7.10.1, `react` 19.2.9, `resend` 6.34.1 and `vitest` 5.0.5 have not moved.
- [x] 1.4 Update the Next version in `web/README.md` (which still says 16.4.2) and `web/PRODUCT.md`. Verify a search for `16\.4` in both finds nothing.

## 2. Install as Hostinger does

- [x] 2.1 On C:, in a clean scratch copy, run `npx pnpm@11 install --frozen-lockfile --config.node-linker=hoisted`. Verify it passes the lockfile and release-age checks, and that `assert-hoisted`, `check:prisma-pin` and both `prisma generate` runs pass.
  - *Notes (23 Dec 2026):* a clean pnpm 11.29.1 frozen hoisted install with scripts passed in 37 s; `assert-hoisted`, `check:prisma-pin` and both `prisma generate` runs pass.
- [x] 2.2 Run `pnpm audit` and `pnpm why next vite semver postal-mime`. Verify the audit is clean and each package has one version, the fixed one. Record any new advisory here.
  - *Notes (23 Dec 2026):* pnpm 11 audit: "No known vulnerabilities found". One version of each package, on this install and on the NTFS copy.
- [x] 2.3 Load `resend` with both `import` and `require` and construct a client with a dummy key. Verify neither throws. Send nothing.
  - *Notes (23 Dec 2026):* both formats load and construct a client; nothing was sent.

## 3. Test

- [x] 3.1 Sync and install on the NTFS copy, then run typecheck and the unit tests side by side. Verify typecheck is clean and the only failure is the known `lab-bridge` one.
  - *Notes (23 Dec 2026):* typecheck exit 0; unit 453 passed, 1 skipped, 1 failed (the known `lab-bridge` one).
- [x] 3.2 With the owner's go-ahead, run the database tests against the test databases. Verify all pass, or record that they did not run.
  - *Notes (23 Dec 2026):* the owner approved the test-database runs. 21 files, 163 tests, all passed. A wrapper pointed every database variable, `DIRECT_URL` included, at the two local test databases and checked that neither matches a real one.
- [x] 3.3 Build with `--webpack` against the test databases, including `bind-all-interfaces.mjs`. Verify it completes. Then start the standalone output from an isolated folder and verify `/` returns 200, and that it refuses to start without `DATABASE_URL`.
  - *Notes (23 Dec 2026):* the build passes with Next 16.5.3 (webpack), with one warning about `createRequire` in `office-bridge.ts`, a file unchanged since October. From an isolated folder with no `.env`, `/`, `/coach`, `/c-suite` and `/login` return 200, an unknown address 404, and the image optimizer still serves a JPEG. Without `DATABASE_URL` it prints the validation error and exits 1. The copy has no `lab` folder, so the lab bundling step was skipped, as before.
- [x] 3.4 Run every Playwright project in at most two streams, only one of them using the test database. Compare any failure with the 23 Dec baseline (512 passed, 41 skipped, 1 timing flake). Verify there are no new failures.
  - *Notes (23 Dec 2026):* the main stream ran all 554 tests: 510 passed, 41 skipped, 3 failed. A second stream repeated 245 of them at the same time: 234 passed, 7 skipped, 4 failed. The 7 failures were four timeouts or aborted page loads and three WebKit crashes in a row. Each failed test then passed twice with nothing else running, so they are counted as load, not regressions.

## 4. Ship

- [x] 4.1 Show the owner the results and ask before pushing. Verify by recording the answer here.
  - *Notes (23 Dec 2026):* while the database tests were running, the owner wrote "push when finished". Read as: push once the checks in group 3 pass; anything new that fails goes back to the owner first.
- [x] 4.2 Commit by path (the three dependency files, the two docs and this change folder) and push `main-clean`. Verify the push fast-forwards.
  - *Notes (23 Dec 2026):* `4f8de1d` pushed, fast-forward from `032f3ad`.
- [x] 4.3 Watch ajarin.org until the new build is live. Verify `/`, `/coach`, `/team`, `/contact`, `/c-suite`, `/c-suite/membership` and `/login` answer as before, and that the GitHub Pages workflow succeeds.
  - *Notes (23 Dec 2026):* ajarin.org moved from build `2ZkgccnHDIymocyrdqE-P` to `6yXXc-1VrMpKpWAGbdhNH` about two minutes after the push, and its scripts report Next 16.5.3. All seven pages listed return 200, as do the other public pages, the image optimizer and `/lab`; `/gg8` still redirects to `/c-suite` and `/office` to `/login`. The GitHub Pages workflow runs only for pushes to `main`, so this push did not start it: the Turbopack build of 16.5.3 is untested.
- [x] 4.4 Ask the owner to confirm in GitHub that all 12 alerts have closed. Verify by recording the result here.
  - *Notes (23 Dec 2026):* the owner confirmed that GitHub's list is all clear.

## 5. postal-mime 4.2.2 (added 23 Dec 2026)

- [x] 5.1 Raise the `postal-mime` override to 4.2.2 for GHSA-mj7g-3mmm-m3wc (Moderate: 4.2.1 still cut a sender's domain short at a Unicode space). Re-resolve with pnpm 11 and verify the lockfile diff touches only `postal-mime`.
  - *Notes (23 Dec 2026):* 4.2.2 was published 2026-12-21T08:16Z, past the 24-hour release age. The diff is `postal-mime` and its `overrides:` line only.
- [x] 5.2 Verify a clean pnpm 11 frozen hoisted install, the audit, loading `resend`, typecheck, unit tests, the build, and the lead form and admin browser tests.
  - *Notes (23 Dec 2026):* all pass, apart from the known `lab-bridge` unit test: 453 unit tests and 13 browser tests passed. The full browser suite was not repeated: only `postal-mime` moved since it ran. A first attempt failed because C: was full; it was rerun after the scratch copies were deleted.
- [x] 5.3 Commit and push `main-clean` with the owner's go-ahead. Verify the new build on ajarin.org, and that GitHub drops GHSA-mj7g-3mmm-m3wc.
  - *Notes (23 Dec 2026):* `1d7955f` pushed with the owner's go-ahead. ajarin.org moved to build `_JCnjlXaHCcrlXKJf-CYF` about two minutes later, and the ten pages checked return 200. The owner confirmed that GitHub's list is all clear, this advisory included.
