> Run every test and build on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web` (`G:` is exFAT).
> Read `web/AGENTS.md` and `web/node_modules/next/dist/docs/` before writing route or page code.
> Ordered so the parts that are broken today are fixed first (client IP, sign-in limits).

## 1. Trusted client address

- [x] 1.1 Add `TRUSTED_PROXY_HOPS` to `web/src/lib/env.ts` (optional integer 0–5, default 1) and to `web/.env.example`. Verify: `tests/unit/env.test.ts` covers the default, a valid value, and rejecting `-1`/`6`/`"x"`.
- [x] 1.2 Add `web/src/lib/client-ip.ts` (`clientIp(req, hops)`, design D1). Verify with new `tests/unit/client-ip.test.ts`:
  - spoofed leftmost entry ignored with hops 1
  - hops 2 picks the second from the right
  - fewer entries than hops falls back to `x-real-ip`
  - hops 0 ignores both headers and returns `"unknown"`
  - whitespace is trimmed
- [x] 1.3 Make `requestMeta()` in `web/src/lib/http.ts` delegate to `clientIp`. Verify: `tests/unit/http.test.ts` and `tests/unit/lab-bridge.test.ts` pass, and a new lab-bridge case asserts the forwarded `x-forwarded-for` is the trusted address.
- [ ] 1.4 Add a one-time, env-guarded log (`LOG_PROXY_SHAPE=1`) on `/api/v1/session` GET. It prints only the number of `X-Forwarded-For` entries and whether `x-real-ip` is present, never values. Verify: a unit test shows it logs no IP-shaped string. On Hostinger: enable it, read the count, set `TRUSTED_PROXY_HOPS`, disable it, and record the value in PRODUCT.md.

## 2. Limiter core (CCG)

- [x] 2.1 Add migration `web/prisma/migrations/20261128000000_rate_limit/migration.sql` and the `RateLimitCounter` model in `web/prisma/schema.prisma` (design D2 table, bucket CHECK). Verify: `prisma migrate dev` applies on a copy of the current DB, and `prisma migrate diff` reports no drift.
- [x] 2.2 Add `web/src/lib/rate-limit.ts`: `RATE_LIMITS`, `keyHash`, `peek`, `hit`, `clear`, raw-SQL atomic upsert, approximated sliding window, `retryAfterSeconds`, ~2% batched prune.
  - Verify with new `tests/unit/rate-limit-math.test.ts`: window start, estimate decay, retry-after at the window edge and mid-window.
  - Verify with new `tests/db/rate-limit.test.ts`:
    - 20 concurrent `hit`s → count 20
    - the 6th hit of a max-5 bucket is refused
    - `clear` resets
    - stored rows contain no raw IP or email (scan every text column)
    - prune deletes rows older than 2 × the longest window
- [x] 2.3 Add a unit test asserting the bucket list in `RATE_LIMITS` equals the migration's bucket CHECK list (parse the SQL). Verify: the test fails if either list changes alone.

## 3. Sign-in lockout

- [x] 3.1 Change `SessionService.login` in `web/src/lib/session-service.ts`:
  - signature `login(email, password, meta: { ip })`
  - result `{ ok: true, user, token } | { ok: false, reason: "INVALID" | "RATE_LIMITED", retryAfterSeconds? }`
  - peek before bcrypt; hit both buckets on failure; clear `login.email` on success (design D3)

  Verify: `pnpm exec tsc --noEmit` flags every old caller until updated, and `tests/db/session-service.test.ts` / `account-service.test.ts` are updated to the new signature and pass.
- [x] 3.2 Update `web/src/app/login/route.ts` and `web/src/lib/login-page.ts` to pass `requestMeta(req)` and render the too-many message (429) for `RATE_LIMITED`. Verify with new cases in `tests/db/sign-in-limits.test.ts`:
  - 6th attempt with the correct password refused after 5 failures
  - unknown email gets an identical 6th response (status and body)
  - bcrypt not called while locked (spy on `bcrypt.compare`)
  - success after 4 failures resets the count
- [x] 3.3 Update `web/src/app/(gg8)/gg8/session/route.ts` the same way (303 back to `/gg8/sign-in` with `error=too_many`). Verify: a DB test shows 3 failures at `/login` + 3 at `/gg8/session` for one email locks both forms. `tests/db/gg8-sign-in.test.ts` still passes.
- [x] 3.4 Verify: a locked email can still request a password reset (accepted subject to reset limits) and can still start Google sign-in.

## 4. Other limited surfaces

- [x] 4.1 `/register` POST: `hit(register.ip)` first; over the limit, re-render with the too-many message (429), no account. Verify: the 6th registration from one address in 60 minutes creates no account.
- [x] 4.2 `/forgot-password` POST: `hit(reset.request.ip)` and `hit(reset.request.email)`; over either, skip the send and show the unchanged response. Verify: the 4th request for one email in 60 minutes sends no code, and the response HTML equals a normal request's.
- [x] 4.3 `/reset-password` POST: `peek(reset.verify.ip)` before `resetPassword`, and `hit` on `INVALID_CODE`. Verify: the 11th wrong code from one address (across emails) in 15 minutes is refused without consuming a code attempt.
- [x] 4.4 `/account/email` POST: `hit(email-change.account)`. Verify: the 6th request in 60 minutes is refused with no code sent, and the existing 60 s throttle still answers first when it applies.
- [x] 4.5 `/login/google` GET (and `/admin/login/google` if it starts a flow): `hit(google.start.ip)`; over the limit, 303 to `/login?error=too_many`. Verify: the 31st start in 15 minutes doesn't redirect to Google (`tests/db/google-sign-in.test.ts` + `google-fake.ts`).
- [x] 4.6 `LeadService.submit`: replace the `lead_attempt` write and count with `hit(lead.ip)` before the transaction, and keep `RATE_LIMIT_WINDOW_MS` for `Retry-After`. Verify:
  - `tests/db/lead-service.test.ts` rate-limit cases pass via the limiter
  - no new `lead_attempt` rows are written
  - a spoofed leftmost XFF can't dodge the limit (route-level test)

## 5. GG8 availability fence

- [x] 5.1 Add `web/scripts/gg8-schema-version.mjs`, which writes `src/generated/gg8-schema-version.ts`. Add it to `package.json` `build` before `next build`, and to `db:generate`. Verify: running it outputs `GG8_EXPECTED_MIGRATION = "20261202000000_lifecycle"` once task 6.1 exists.
- [x] 5.2 Change `web/scripts/migrate-gg8.mjs` to warn and exit 0 when a configured migrate fails. Verify: running it with `GG8_DATABASE_URL=postgresql://x@127.0.0.1:1/x` exits 0 and prints the warning.
- [x] 5.3 Add `web/src/lib/gg8-availability.ts` (design D5: 3 s timeout, 60 s OPEN cache, 10 s failure cache). Gate `membershipService()` and the lifecycle service in `web/src/lib/services.ts` on `OPEN`. Verify with new `tests/db/gg8-availability.test.ts`: NOT_CONFIGURED, UNREACHABLE (bad port), SCHEMA_BEHIND (expected name stubbed above the newest applied), OPEN.
- [x] 5.4 Add a unit test that fails if any file under `src/app/(ccg)/` or a CCG-only lib imports `gg8-availability` or `gg8-db`. Verify: the test passes now and fails when such an import is added.

## 6. GG8 schema (expand-only)

- [x] 6.1 Add `web/prisma-gg8/migrations/20261202000000_lifecycle/migration.sql` (design D6 steps 1–8) and mirror it in `web/prisma-gg8/schema.prisma`. Verify: `prisma migrate deploy --config prisma.gg8.config.ts` applies on a copy that has `20261201000000_membership` with existing rows, and `prisma generate --config prisma.gg8.config.ts` succeeds.
- [x] 6.2 Extend `web/tests/db/gg8-schema-constraints.test.ts`. Verify the database refuses:
  - updating or deleting `membership_plan`
  - an application with `('gg8-monthly', 4000000)`
  - `status = 'ACCEPTED'` with null `decided_at`
  - a redacted row with a phone
  - a second live membership for one account
  - a payment whose amount ≠ months × unit price
  - months 0 or 13
  - updating or deleting an audit event

  It must also accept the old server's insert shape (SUBMITTED, `gg8-monthly`, 5000000, phone set, no decision columns).
- [x] 6.3 Add a DB test asserting `GG8_PLAN` (code and price in `src/content/gg8-membership-copy.ts`) exists as a `membership_plan` row. Verify: changing `GG8_PLAN.priceIdr` alone fails the test.

## 7. Lifecycle services

- [x] 7.1 Add `web/src/lib/gg8-roles.ts` (`canReadGg8`, `canDecideGg8`). Verify with a unit test: read = STAFF/EDITOR/ADMIN/OWNER, decide = ADMIN/OWNER, MEMBER neither.
- [x] 7.2 Add `web/src/lib/membership-lifecycle.ts` with `membershipState`, an Asia/Jakarta `todayJakarta`, and `endOfMonth` arithmetic. Verify with new `tests/unit/membership-state.test.ts`:
  - PENDING_PAYMENT / ACTIVE / LAPSED / CANCELLED
  - lapse at the Jakarta date boundary (UTC 17:00 the day before)
  - Dec→Jan rollover
  - first payment, extension while paid, payment after a lapse (the three spec dates)
- [x] 7.3 Implement `decide`, `withdraw`, `recordPayment`, `cancel`, `accountView` and `isActiveGg8Member`, each in one transaction with its audit event (design D7). Verify with new `tests/db/membership-lifecycle.test.ts`:
  - accept creates the membership with snapshot, plan and price
  - decline records the note
  - two concurrent `decide` calls give one success and one `ALREADY_DECIDED`
  - withdraw by the owner only
  - payment amounts and `paid_through`
  - payment on a cancelled membership refused
  - double cancel → `ALREADY_CANCELLED`
  - every action leaves exactly one audit event
- [x] 7.4 Update `MembershipService.submit`:
  - `hit(gg8.apply.account)` before the verdict and transaction
  - `ALREADY_MEMBER` when a live membership exists
  - APPLY audit event in the transaction
  - stop writing `membership_attempt`

  Verify: `tests/db/membership-service.test.ts` passes. New cases: reapply after decline succeeds; a member gets 409 `ALREADY_MEMBER`; for an account whose application is older than 10 minutes, five duplicates get 409 and the sixth gets 429.
- [x] 7.5 Add `redactExpired(now)` and `web/scripts/gg8-retention.mjs` (`pnpm gg8:retention`). Verify with a DB test: an application declined 12 months + 1 day ago is redacted with a REDACT event; one declined 11 months ago, and any accepted one, are kept; batches stop at 100.

## 8. Mail

- [x] 8.1 Add `sendMembershipDecision` to `web/src/lib/mailer.ts`. Put the accept and decline copy in `gg8-membership-copy.ts`, marked `// owner to confirm`. Verify: `tests/unit/mailer.test.ts` covers both subjects and bodies, no currency other than the plan price, and no bank or payment details. The log-mailer fallback works without `RESEND_API_KEY`.

## 9. Routes and pages (unstyled semantic HTML)

- [x] 9.1 Add `POST /gg8/membership/withdraw` (same-origin → session → availability → limiter → service; JSON 202/401/403/409/429/503 or form 303). Verify: route unit tests for each branch.
- [x] 9.2 Update `/gg8/membership/applications` POST for `ALREADY_MEMBER` (409) and availability (503 with reason). Verify: `tests/unit/gg8-applications-route.test.ts` covers the new branches.
- [x] 9.3 Update `/gg8/membership/apply` to render `accountView` states (form / submitted + withdraw / pending payment / active / lapsed) and the not-open-right-now message for every non-OPEN availability. Verify: e2e per state, using seeded GG8 rows.
- [x] 9.4 Add the decision, payments and cancel POST routes under `/gg8/staff/...` (same-origin → session → `canDecideGg8` → availability → service; 403 for STAFF/EDITOR). Verify: route tests for role refusal, 409 races, and success redirects.
- [x] 9.5 Update `/gg8/staff`:
  - runs `redactExpired`
  - `?page=` / `?status=` with validation, 50 per page
  - decision columns and erased marker
  - accept/decline forms only for `canDecideGg8`
  - availability reason when not OPEN

  Verify: e2e shows STAFF sees no controls, ADMIN does, page 2 starts at the 51st, and the status filter works.
- [x] 9.6 Add `/gg8/staff/members` (state, paid-through date, payments; payment and cancel forms only for `canDecideGg8`; `noindex`). Verify: e2e with JavaScript disabled: apply → ADMIN accepts → records 1 month → the member's apply page says paid through the end of that month.
- [x] 9.7 Extend `tests/unit/gg8-gate-coverage.test.ts` to every new route and page. Verify: anonymous requests get 303/401, MEMBER gets 403 or a redirect to `/gg8`, and removing a check fails the test.

## 10. Docs

- [ ] 10.1 Update `web/PRODUCT.md`: the limits table, `TRUSTED_PROXY_HOPS` and its verified Hostinger value, the application lifecycle and roles, membership and hand payments, derived states, 12-month retention, the audit trail, GG8 availability behaviour, and the unchanged `/register` wording. Verify: every number matches `RATE_LIMITS` and the specs.
  - *Folded into rename-gg8-to-c-suite-coaching-golf 5.1 (3 Dec 2026):* the limits table (matching `RATE_LIMITS`), the lifecycle, roles, retention, audit, availability and `/register` wording are in `PRODUCT.md`; payments and derived payment states were removed by that change. Open: the verified Hostinger value of `TRUSTED_PROXY_HOPS` (needs Hostinger access, like 1.4).

## 11. Final verification

- [x] 11.1 On the NTFS copy, run `pnpm test` and `pnpm exec playwright test`. Verify: all green, including the existing contact, leads, login, register, Google, staff-role, lab and GG8 suites.
- [x] 11.2 On the NTFS copy, run `pnpm build`. Verify: typecheck and build pass (the `540fca6` lesson).
- [x] 11.3 Build with `GG8_DATABASE_URL` pointing at an unreachable host. Verify: the build exits 0 with the warning, and after `pnpm start` `/` and `/gg8` return 200 while the application endpoint returns 503.
- [x] 11.4 Run the GitHub Pages build (prune steps + `GITHUB_PAGES=1 pnpm exec next build`). Verify: it succeeds with no `gg8` output.
- [x] 11.5 Run `openspec validate rate-limits-and-gg8-membership-lifecycle --strict`. Verify: no errors.
