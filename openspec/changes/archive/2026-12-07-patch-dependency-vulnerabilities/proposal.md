## Why

GitHub lists six unpatched advisories against `web/` (1 Dec 2026): one High for `mysql2`, one Moderate for `next`, and four for `fast-uri` (two Moderate, two Low). `pnpm audit` on the same lockfile finds more. `next` 16.4.2 is behind seven Moderate advisories, all fixed in 16.4.5. `effect` 3.20.0 has one High (a ReDoS, GHSA-7589-6fvf-x4pw) that GitHub has not listed yet. All of them live in `web/pnpm-lock.yaml` only; `lab/server` and `office/server` contain none of these packages.

## What Changes

- **`next` 16.4.2 → 16.4.6** (a direct dependency, pinned exactly as before). 16.4.6 is the newest 16.4.x patch, released 9 Nov 2026, and includes 16.4.5's fixes. That covers CVE-2026-119790 from the GitHub list and the six other Next advisories `pnpm audit` reports: CVE-2026-119346 to -119351. It stays within the minor version, so there are no new APIs or config changes.
- **`mysql2` 3.24.4 → 3.25.0** for GHSA-f763-mv98-7rv9, the version the advisory names. `prisma` 7.10.1 pins `mysql2` exactly, and 7.10.1 is the newest Prisma 7. The project must stay on 7.10.x; `latest` is a Prisma 8 RC without `migrate`. So the fix is a pnpm override.
- **`fast-uri` 3.1.8 → 3.1.9** for CVE-2026-110306, -110180, -110095 and -110725, the only patched 3.x. It comes through `prisma` → `@prisma/dev` → `@prisma/streams-local` → `ajv`. Set by the same override mechanism, so all three transitive fixes are handled alike.
- **`effect` 3.20.0 → 3.22.1** for GHSA-7589-6fvf-x4pw (High). It comes through `prisma` → `@prisma/config`, which pins it exactly. This is added to the list because `pnpm audit` reports it and the fix is the same one-line override.
- **Shipped in two pushes (decided 1 Dec 2026).** pnpm 11.29, which Hostinger installs with, refuses lockfile entries published less than 24 hours earlier (`minimumReleaseAge`). `mysql2` 3.25.0 and its new dependency `sql-escaper` 1.10.1 were both inside that window. So the first push carries `next`, `effect` and `fast-uri`. The `mysql2` override follows once 3.25.0 is past 24 hours (2026-11-30T23:10Z), with `sql-escaper` resolved to the older 1.10.0. See design.md Decision 4.
- **Extended on 1 Dec 2026.** Once 3.25.0 had shipped, GitHub listed GHSA-mccj-fxgw-vqw2 and GHSA-cc6q-ch5m-cffx against it (both fixed in `mysql2` 3.26.0), and CVE-2026-137199 against `cross-spawn` 7.0.6 (Critical, fixed in 7.1.0). Both are pulled in only by the Prisma CLI, so the same override block now pins `mysql2` 3.26.0 and `cross-spawn` 7.1.0. See design.md Decision 5.
- **Extended on 7 Dec 2026.** GitHub listed CVE-2026-137197 (High) against `cross-spawn` 7.1.0, the version group 6 pinned: command injection on Windows when the command is not a plain program name or path. It is fixed in 7.1.1 (published 2026-11-28, same dependencies), so the override now pins `cross-spawn` 7.1.1.
- The overrides only rewrite the vulnerable ranges. Once a later Prisma release ships fixed versions itself, they match nothing and can be removed.

**Exposure, for the record:**
- **`next`** is the only one of these in the production server. The app calls `unstable_cache` (`src/lib/content.ts`, public content only). It has no `'use cache'` functions, no Edge routes, no `next/image`, and no route handlers that forward fetched responses.
- **`mysql2`, `fast-uri` and `effect`** are reached only by the Prisma CLI during install and build. The app uses Postgres; nothing imports `mysql2`.

The upgrade is still due: these advisories are open on the repository, and the Next.js dev server warns about 16.4.2 on every start.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
_None._ No requirement changes. This is a dependency patch with no change in behaviour, so the change sets `skip_specs: true`. The `hostinger-runtime` requirements (the hoisted pnpm 11 install, and the standalone server resolving its own dependencies) must keep holding. Tasks verify them.

## Impact

- `web/package.json`: `next` pinned to 16.4.6.
- `web/pnpm-workspace.yaml`: a new `overrides` block for `mysql2`, `fast-uri` and `effect`. pnpm 11 on Hostinger reads settings only from this file.
- `web/pnpm-lock.yaml`: regenerated. Hostinger's `pnpm build` runs `pnpm install --frozen-lockfile`, so the lockfile and the overrides must be committed together.
- No source, schema, migration or environment changes. Deploys with the normal `main-clean` push.
