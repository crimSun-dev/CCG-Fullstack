## Context

See proposal.md (Why) for the advisory list. Relevant current state in `web/`:

- **Install setup.** pnpm with `nodeLinker: hoisted`. Settings live in `pnpm-workspace.yaml`, because pnpm 11, which Hostinger uses, ignores `package.json#pnpm` and `.npmrc`. This machine has pnpm 10.19.0, and the lockfile is v9. Hostinger's `pnpm build` starts with `pnpm install --config.node-linker=hoisted --frozen-lockfile`, so a lockfile that disagrees with the manifest or overrides fails the deploy.
- **Pinning.** Every direct dependency is pinned exactly. `scripts/check-prisma-pin.mjs` fails unless `prisma` and `@prisma/client` are 7.10.x. Prisma 7.10.1 is the newest 7.x release; npm `latest` is 8.0.0-rc.36, which has no `migrate`.
- **Where each vulnerable version comes from** (`pnpm why`):

| Package | Installed | Pulled in by | Range there | Fixed in |
|---|---|---|---|---|
| `next` | 16.4.2 | `web` directly | `16.4.2` | ≥ 16.4.5 |
| `mysql2` | 3.24.4 | `prisma@7.10.1` | `3.24.4` (exact) | ≥ 3.25.0 |
| `effect` | 3.20.0 | `@prisma/config@7.10.1` | `3.20.0` (exact) | ≥ 3.22.1 |
| `fast-uri` | 3.1.8 | `ajv@8.20.0` ← `@prisma/streams-local` ← `@prisma/dev` ← `prisma` | `^3.0.1` | ≥ 3.1.9 |

- **What the app uses.** `next` is in the production server. `src/lib/content.ts` calls `unstable_cache` for public, non-per-user data. There is no `'use cache'`, `cacheComponents`, Edge runtime or `next/image`. The other three packages load only inside the Prisma CLI (`prisma generate` and `migrate` during the build). Nothing imports `mysql2`, and the databases are Postgres (Neon).

## Goals / Non-Goals

**Goals:**
- Clear all six GitHub advisories and every `pnpm audit` finding for these four packages, with the smallest version moves that do it.
- Keep the Hostinger install (pnpm 11, hoisted, frozen lockfile) and the Prisma 7.10.x pin exactly as they are.

**Non-Goals:**
- **Moving to Prisma 8 or Next 16.5+.** Separate changes, if wanted.
- **Patching other advisories that show up after the bump.** Task 2.2 records them; they are not fixed here unless they share this mechanism.
- **Cleaning up the old `pnpm.onlyBuiltDependencies` in `package.json`.** pnpm 10 still reads it locally. Unrelated.

## Decisions

### 1. `next`: bump the direct pin to 16.4.6
16.4.5 is the first patched release. 16.4.6 is the newest 16.4.x patch (9 Nov 2026, over three weeks old) and only adds fixes on top. A patch bump within 16.4 keeps the APIs and config as they are, including `experimental.globalNotFound` and `output: "standalone"`. The `@next/swc-*` binaries follow `next` automatically.

- *Alternative: 16.4.5 exactly.* It is also fine, but it leaves out the 16.4.6 fixes for no gain. Rejected.
- *Alternative: the `next upgrade` tool.* Not needed for a one-line patch pin. A plain version edit keeps the diff reviewable.

### 2. `mysql2`, `effect`, `fast-uri`: pnpm overrides with range selectors, in `pnpm-workspace.yaml`
```yaml
overrides:
  "mysql2@<3.25.0": "3.25.0"
  "effect@<3.22.1": "3.22.1"
  "fast-uri@<3.1.9": "3.1.9"
```
- **Why overrides:** Prisma pins `mysql2` and `effect` exactly, and no newer Prisma 7 exists, so an override is the only way to move them. `fast-uri` could be refreshed inside `ajv`'s range, but a refresh is not durable: any later re-resolution could bring 3.1.8 back. Listing all three keeps one visible place for "transitive security pins".
- **Why selectors (`pkg@<fixed>`):** they rewrite only the vulnerable versions. When Prisma ships fixed versions itself, the overrides stop matching anything and can be deleted. Nothing is forced upward past what upstream asks for.
- **Why exact targets:** the repo pins exactly. These are the advisories' named fix versions, and each stays within its major. `mysql2` 3.25.0 is two days old, but it is the advisory's fix, and 3.26.0 is one day old. `effect` 3.22.1 (July) is preferred over 3.22.5 (12 days old).
- **Why `pnpm-workspace.yaml`:** pnpm 11 on Hostinger reads settings only there, and pnpm 10.19 here reads it too. The overrides are written into the lockfile's `overrides:` block, so a frozen install on Hostinger checks the same values.

### 3. Verify the Hostinger install path before pushing
pnpm 10 regenerates the lockfile here, but Hostinger installs with pnpm 11 and `--frozen-lockfile`. Task 3.1 runs pnpm 11 frozen against a scratch copy of the three manifest files, so a mismatch shows up locally instead of as a 503 after deploy.

### 4. Split `mysql2` into a second push (added during apply)
Task 3.1 found that pnpm 11.29 enforces a 24-hour `minimumReleaseAge` by default. On the full lockfile its frozen install failed with `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`: `mysql2@3.25.0` was published 2026-11-29T23:10Z, and `sql-escaper@1.10.1`, which mysql2 3.25.0 takes through `^1.10.0`, was published 2026-11-30T14:25Z. Hostinger installs with pnpm 11, so pushing then would most likely have failed the deploy. `next` 16.4.6, `effect` 3.22.1 and `fast-uri` 3.1.9 are all older than 24 hours and pass.

The first push carries those three. The lockfile is re-resolved from the committed one, so `mysql2` 3.24.4 and `sql-escaper` 1.5.2 stay exactly as they were. `mysql2` is loaded only by the Prisma CLI, and the app runs on Postgres, so the deferral leaves no runtime exposure. The `mysql2` override lands after 2026-11-30T23:10Z (group 5 of tasks.md). Its `sql-escaper` must resolve to 1.10.0 (2026-11-29T06:32Z), which satisfies `^1.10.0` and is old enough. Resolving with pnpm 11 picks it automatically; with pnpm 10, add a `sql-escaper` override or check the version before committing.

- *Alternative: `minimumReleaseAgeExclude` for the two packages.* It would let everything ship at once, but it turns off the supply-chain guard for a dependency published hours earlier. Rejected by the owner.
- *Alternative: hold the whole change until mysql2 is 24 hours old.* That delays the `next` fixes, the only ones that matter at runtime, for no gain.

### 5. Advisories published mid-change go in the same override block (added 1 Dec 2026)
After the mysql2 push, GitHub listed two new `mysql2` advisories, fixed in 3.26.0, and a Critical `cross-spawn` advisory, fixed in 7.1.0 (`cross-spawn` comes through `prisma` > `@prisma/dev` > `foreground-child`). Both packages are reached only by the Prisma CLI, so they share Decision 2's mechanism, which the Non-Goals allow. The `mysql2` selector moves to `<3.26.0`. The `cross-spawn` selector is bounded below (`>=7.0.0 <7.1.0`), so it cannot pull a future 6.x consumer across a major version. Both targets are over 24 hours old.

## Risks / Trade-offs

- **[Risk]** The Prisma CLI misbehaves with a newer `effect` or `mysql2` than it was built against. → **Mitigation:** both moves stay within their major (effect 3.20 → 3.22, mysql2 3.24 → 3.25). `prisma generate` for both schemas (task 2.3) exercises the config loader, which is where `effect` runs. `mysql2` is never loaded for Postgres. Rollback is deleting one override line.
- **[Risk]** Next 16.4.6 changes behaviour the site relies on. → **Mitigation:** patch release. Typecheck, unit tests, the dev-server smoke test, `gg8-layout.spec.ts` and the build (tasks 2.4–2.6) cover the routes and both root layouts.
- **[Risk]** A local `next build` needs a database to prerender CCG pages, so it can't run fully here. → **Mitigation:** task 2.6 tries it with placeholder env. If it fails only on data access, it records the failing step, and the build proof becomes the Hostinger deploy log (task 4.2).
- **[Trade-off]** The overrides are hand-maintained pins. → The selector form retires them automatically, and a comment in `pnpm-workspace.yaml` names the advisory behind each line.

## Migration Plan

1. Commit `package.json`, `pnpm-workspace.yaml` and `pnpm-lock.yaml` together, and push to `main-clean`.
2. Hostinger rebuilds (`pnpm build` → frozen install → prisma generate/migrate → `next build`). Confirm the deploy is live and the site serves.
3. GitHub re-scans the lockfile and closes the six advisories.

**Rollback:** revert the commit. Hostinger reinstalls the previous lockfile. No data or schema is touched.
