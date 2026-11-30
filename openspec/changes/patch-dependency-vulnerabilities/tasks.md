## 1. Bump and override

- [x] 1.1 In `web/package.json`, change `"next": "16.4.2"` to `"next": "16.4.6"`. Change nothing else in the file. Verify with `git diff web/package.json`: exactly one changed line.
- [x] 1.2 In `web/pnpm-workspace.yaml`, add the `overrides` block from design.md Decision 2 (`mysql2@<3.25.0` → 3.25.0, `effect@<3.22.1` → 3.22.1, `fast-uri@<3.1.9` → 3.1.9). Add a comment naming the advisory each line answers and noting that it retires once Prisma ships the fixed version. Verify the file still holds `nodeLinker: hoisted` and the `allowBuilds` entries unchanged.
- [x] 1.3 In `web/`, run `pnpm install` (hoisted, per the workspace file). Verify that `pnpm-lock.yaml` gains a top-level `overrides:` block matching 1.2. Verify that `next@16.4.6`, `mysql2@3.25.0`, `effect@3.22.1` and `fast-uri@3.1.9` are the only versions of those packages in the lockfile (no 16.4.2, 3.24.4, 3.20.0 or 3.1.8 left), and that `prisma` and `@prisma/*` stay at 7.10.1.

## 2. Verify locally

- [x] 2.1 Run `pnpm why next mysql2 effect fast-uri`. Verify each resolves to its fixed version on every path.
- [x] 2.2 Run `pnpm audit`. Verify it reports none of GHSA-f763-mv98-7rv9, GHSA-7589-6fvf-x4pw, CVE-2026-119346 to -119351, CVE-2026-119790, CVE-2026-110095, -110180, -110306 or -110725. Record any other advisory it still lists in this task's notes, but don't fix it here (design Non-Goals).
  - *Notes:* `pnpm audit` totals after the change: 0 info, 0 low, 0 moderate, 0 high, 0 critical. Before: 2 low, 9 moderate, 1 high (12 advisories across `next`, `fast-uri` and `effect`; `mysql2`'s advisory is not yet in the npm bulk feed). `pnpm why` shows one version each: next 16.4.6, mysql2 3.25.0, effect 3.22.1, fast-uri 3.1.9.
- [x] 2.3 Run `pnpm check:prisma-pin`, `node scripts/assert-hoisted.mjs` and `pnpm db:generate`. Verify the pin is ok at 7.10.1, the install is hoisted, and both Prisma clients plus `gg8-schema-version.ts` generate without error. This exercises `@prisma/config`, and so `effect`.
- [x] 2.4 Run `pnpm typecheck` and `pnpm test:unit`. Verify typecheck is clean and the unit suite passes. If a test fails, run it on the pre-change lockfile too (`git stash` the three files), to separate an upgrade regression from an existing failure.
- [x] 2.5 Start `npx next dev --webpack` with placeholder `DATABASE_URL`, `LEAD_TO_EMAIL` and `LEAD_IP_SALT`. Verify the startup log no longer carries the Next.js security-vulnerability notice. Verify `/gg8`, `/gg8/program`, `/gg8/about` and `/gg8/membership` return 200. Verify `tests/e2e/gg8-layout.spec.ts` passes 7/7 against it, using a Playwright config with no database and no `webServer`.
- [x] 2.6 Try `npx next build --webpack` with the same placeholder env. Verify it compiles. If it fails only where pages read the database to prerender, record the failing step in this task's notes; the Hostinger deploy in 4.2 is then the build proof. Any other error blocks the push.
  - *Notes:* this cannot run on G:. The drive is exFAT, where `readlink` on a plain file returns `EISDIR` instead of `EINVAL`, and webpack stops with `EISDIR … readlink … account/avatar/route.ts`. That happens on any Next version. So I built a `git archive` copy of `web/` on C: (NTFS) with the three changed files. Next 16.4.6 (webpack) compiled successfully, passed TypeScript and collected page data. Prerender then failed only on `/team` and `/contact`, both Prisma `P1001` (the placeholder database is unreachable), which this task allows. There is one non-fatal webpack warning: `module.createRequire failed parsing argument` in `src/lib/office-bridge.ts`. Not checked whether 16.4.2 shows it too.

## 3. Match Hostinger's install

- [x] 3.1 In a scratch directory, copy `web/package.json`, `web/pnpm-workspace.yaml` and `web/pnpm-lock.yaml`. Run pnpm 11 (`npx pnpm@11 install --frozen-lockfile --config.node-linker=hoisted --ignore-scripts`). Verify it installs without `ERR_PNPM_OUTDATED_LOCKFILE` or an overrides mismatch, and that `node_modules/next/package.json` reads 16.4.6.
  - *Notes (blocked, 1 Dec 2026, 02:08 +07):* pnpm 11.29.0 found the lockfile up to date, so the overrides match. It then failed its default supply-chain check, `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` (24-hour minimum release age): `mysql2@3.25.0` (published 2026-11-29T23:10Z) and `sql-escaper@1.10.1` (2026-11-30T14:25Z, pulled in by mysql2 3.25.0's `^1.10.0`) are too new. `sql-escaper@1.10.0` (2026-11-29T06:32Z) is old enough and satisfies `^1.10.0`. `mysql2@3.25.0` clears the cutoff at 2026-11-30T23:10Z. next 16.4.6, effect 3.22.1 and fast-uri 3.1.9 all pass.
  - *Resolved (split, design Decision 4):* the `mysql2` override was removed and the lockfile re-resolved from the committed one. Only `next` (+9 `@next/*`), `effect` and `fast-uri` move; `mysql2` 3.24.4 and `sql-escaper` 1.5.2 are unchanged. A clean pnpm 11.29.0 install (`--frozen-lockfile --config.node-linker=hoisted`, with scripts, as on Hostinger) then succeeded: next 16.4.6, effect 3.22.1, fast-uri 3.1.9, prisma 7.10.1, and `node_modules/next` is a real directory. After the split, `pnpm audit` still reports 0, `check:prisma-pin` passes, and `db:generate` succeeds.

## 4. Ship

- [x] 4.1 Commit `web/package.json`, `web/pnpm-workspace.yaml`, `web/pnpm-lock.yaml` and this change folder together, with no Claude trailer, and push to `main-clean`. Verify the push fast-forwards.
- [ ] 4.2 Watch the Hostinger build for the push. Verify the frozen install, `prisma generate`, migrations and `next build --webpack` succeed, and that `https://ajarin.org/gg8` and `https://ajarin.org/` load. If the build fails, revert the commit and push. Rollback is the previous lockfile.
- [ ] 4.3 After GitHub re-scans, verify the repository's security tab no longer lists the six advisories from the request (mysql2 GHSA-f763-mv98-7rv9, next CVE-2026-119790, and fast-uri CVE-2026-110306, -110180, -110095 and -110725).

## 5. mysql2 follow-up (after 2026-11-30T23:10Z, when mysql2 3.25.0 is 24 hours old)

- [ ] 5.1 Put the `mysql2` override back in `web/pnpm-workspace.yaml` (`"mysql2@<3.25.0": "3.25.0"`, with its GHSA-f763-mv98-7rv9 comment). Re-resolve so that `sql-escaper` lands on a version over 24 hours old (1.10.0, or 1.10.1 after 2026-12-01T14:26Z). Verify that the lockfile diff touches only `mysql2`, `sql-escaper` and `named-placeholders` (dropped).
- [ ] 5.2 Repeat 3.1 (a clean pnpm 11 frozen install on C:), then `pnpm check:prisma-pin` and `pnpm db:generate`. Verify all pass, with mysql2 3.25.0.
- [ ] 5.3 Commit and push to `main-clean` (no trailer). Verify the Hostinger deploy, and that GitHub drops GHSA-f763-mv98-7rv9.
