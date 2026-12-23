## Why

GitHub lists 12 open advisories against `web/` (23 Dec 2026): 1 Critical, 5 High, 5 Moderate and 1 of unknown severity, in `next`, `vite`, `semver` and `postal-mime`. Most need a setup this site does not have, but the image optimizer (`/_next/image`) answers publicly on ajarin.org and accounts can upload pictures, so at least one denial of service is plausibly reachable today.

## What Changes

- **`next` 16.4.6 → 16.5.3** (direct dependency). This clears eight advisories, CVE-2026-154798 to -154801 and -154807 to -154810. The first fixed release is 16.5.2. No fixed 16.4.x exists, so this is a **minor** upgrade, not a patch.
- **`vite` 8.3.4 → 8.3.7** for CVE-2026-140097 (Critical). Vite is only here because Vitest needs it. It becomes an exact dev dependency, because an override does not move it (design, decision 2).
- **`semver` 7.8.5 → 7.8.6** for CVE-2026-137201, by a pnpm override. It comes through `next` > `sharp`.
- **`postal-mime` 2.7.6 → 4.2.2** for GHSA-q8wm-54mj-r36p, GHSA-jh3p-792r-98gm and, since 4.2.1, GHSA-mj7g-3mmm-m3wc, by a pnpm override. It comes through `resend`, whose newest release (6.51.0) still pins 2.7.6.
- `README.md` and `PRODUCT.md` name the new Next version.

### What the site is exposed to

| Advisory | Severity | Needs | This site |
|---|---|---|---|
| next CVE-2026-154799 | High | A huge PNG from a source the optimizer accepts | **Plausible.** `/avatars/<id>` serves uploaded PNGs from the same origin. Uploads are capped at 256 KB, but their pixel dimensions are not checked. The advisory speaks of remote hosts; that same-origin images also qualify is our reading, not tested. |
| next CVE-2026-154800 | High | A TIFF served from the same origin | Not found: uploads must be JPEG, PNG or WebP by their bytes |
| next CVE-2026-154801 | High | A streaming GET route with no HEAD | Not found: `/office`, the only proxying route, exports HEAD |
| next CVE-2026-154798 | High | Vercel hosting and Server Actions | No: Hostinger, and no `"use server"` in `src` |
| next CVE-2026-154808 | High | A custom `distDir` | No: default `.next` |
| next CVE-2026-154807 | Moderate | `next/font/google` with Turbopack | No: `next/font/local` only |
| next CVE-2026-154809 | Moderate | Authorization in middleware | No middleware or proxy file |
| next CVE-2026-154810 | Moderate | A `<Link>` whose target an attacker controls | Not found: every dynamic `href` starts with a fixed local path |
| vite CVE-2026-140097 | Critical | A Vite dev server exposed to the network | No: Vite only runs the unit and database tests |
| semver CVE-2026-137201 | Moderate | Untrusted version ranges | No: used only by `sharp` |
| postal-mime (both) | Moderate, unknown | Parsing incoming mail | No: `resend` uses it only to forward received mail; the site only sends |

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
_None._ Behaviour should not change, so this change sets `skip_specs: true`. The `hostinger-runtime` requirements must keep holding, and tasks verify them.

## Impact

- `web/package.json`, `web/pnpm-workspace.yaml` and `web/pnpm-lock.yaml`, committed together: Hostinger installs with a frozen lockfile.
- `web/README.md` and `web/PRODUCT.md`: version text only.
- Follows into the lockfile: `sharp` 0.35.6, the `@next/*` packages (including the new `@next/safe-image-optimization`), and Vite's `rolldown` and `postcss`.
- No source, schema, migration or environment change. `lab/server` and `office/server` contain none of the four packages.
- Pushing `main-clean` deploys to ajarin.org.
