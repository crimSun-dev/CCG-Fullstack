## Context

See proposal.md for the advisories and exposure. What shapes the approach:

- Hostinger builds with pnpm 11, hoisted, `--frozen-lockfile`. pnpm 11 reads settings only from `pnpm-workspace.yaml` and refuses packages under 24 hours old. This machine's own pnpm is 10.19.0.
- `scripts/bind-all-interfaces.mjs` rewrites one exact line of Next's generated `server.js` and fails the build if that line changes.
- `next.config.mjs` uses `experimental.globalNotFound` and `output: "standalone"`. Hostinger builds with `--webpack`; the GitHub Pages workflow runs plain `next build`, which is Turbopack.
- G: is exFAT, so Next cannot build there. Builds and Playwright run on the NTFS copy, `C:\Users\Draven Chen\src\ccg-public-web`.

Checked while planning, in a scratch folder (no project file touched):

- With the changes below, pnpm 11.29.1 resolves the lockfile, passes its supply-chain policy, and `pnpm audit` reports "No known vulnerabilities found". That audit did not list the `next` or `postal-mime` advisories before the change either, so for those two the installed version is the proof, not the audit.
- Next 16.5.3 still generates the exact `hostname` line, and still accepts `globalNotFound`.
- `postal-mime` 4.2.1 has the default export and static `parse(raw, { attachmentEncoding })` that `resend` 6.34.1 calls from its ES module build.

## Goals / Non-Goals

**Goals:**
- Clear all 12 advisories with the smallest version moves that do it.
- Keep the Hostinger install path, the Prisma 7.10.x pin and the existing overrides as they are.

**Non-Goals:**
- Adopting Next 16.5 features, or moving to Vite 8.4, Vitest 5.1, Prisma 8 or a newer `resend`.
- Turning off the image optimizer or checking avatar dimensions. The site never uses `next/image`, so both are sensible hardening, but they change behaviour and belong in their own change.

## Decisions

### 1. `next`: pin 16.5.3
16.5.2 is the first fixed release. 16.5.3 (17 Dec 2026) adds only a small packaging fix, docs and tests on top.
- *Alternative: stay on 16.4.x.* No fixed release exists.
- *Alternative: 15.5.31.* A fixed release, but a major version backwards.

### 2. `vite`: an exact dev dependency, 8.3.7
Vite is an automatically installed peer of Vitest. In the trial, an override left 8.3.4 in the lockfile and only added a peer warning. As a direct dev dependency it resolved to 8.3.7 everywhere.
- *Alternative: 8.4.5.* A minor move with a new bundler version, for no security gain.

### 3. `semver` and `postal-mime`: overrides in `pnpm-workspace.yaml`
```yaml
  "semver@>=7.0.0 <7.8.6": "7.8.6"
  "postal-mime@<4.2.1": "4.2.1"
```
This is the block and style the project already uses. Each line carries a comment naming its advisories and its parent, and stops matching once the parent moves. The `semver` range is bounded so it cannot pull an older major across.

The `postal-mime` move crosses two major versions, which overrides normally should not do. It is acceptable because `resend` calls it in one place, forwarding received mail, which this site never does, and that call's API still exists.
- *Alternative: upgrade `resend`.* 6.51.0 pins the same vulnerable version.
- *Alternative: dismiss the alert as unreachable.* Safe today, but the alert stays or has to be explained, and it would become real if the site ever received mail.

### 4. Resolve with pnpm 11, starting from the committed lockfile
This is how the last patches were made, and it applies the release-age rule Hostinger applies. pnpm 11 adds `libc:` lines that earlier changes removed; remove them again so the diff shows only real moves.

## Risks / Trade-offs

- [Next 16.5 is a minor release and may change rendering, navigation or caching] → Full build and the whole Playwright suite before pushing, then a live check.
- [The standalone server or its bind rewrite breaks, giving a 503] → The build runs `bind-all-interfaces.mjs`, and a task starts the standalone output and requests `/`.
- [`postal-mime` 4 fails to load and takes `resend`, and so all mail, down with it] → A task loads `resend` in both module formats, and the lead tests cover sending with a stub. No real mail is sent.
- [Turbopack on GitHub Pages behaves differently from webpack] → Watch that workflow after the push.
- [The database tests reset the test databases, and the permission check paused them earlier today] → They need the owner's go-ahead. If they do not run, say so before asking to push.

## Migration Plan

1. Commit the manifest, workspace file, lockfile and docs together. With the owner's approval, push `main-clean`.
2. Hostinger rebuilds. Watch ajarin.org until the build id changes, then check the pages.
3. GitHub rescans the lockfile and closes the alerts.

**Rollback:** revert the commit and push. No data or schema is involved.
