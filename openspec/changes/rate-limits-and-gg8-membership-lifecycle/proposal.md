## Why

The CCG site and the GG8 TC section are about to take real applicants and paying members, but the system isn't ready.

**The site is open to abuse:**
- **Spoofable client IP.** The client IP comes from the leftmost `X-Forwarded-For` value, which the client controls. The enquiry rate limit can therefore be bypassed, and CK Virtual Lab receives the same forgeable IP.
- **Unlimited password guessing.** Password sign-in has no attempt limit, on either of its two forms (`/login` and `/gg8/sign-in`).
- **Other unprotected forms.** Registration, password-reset requests and Google sign-in starts have no limits either.

**GG8 membership can't be managed:**
- **Applications never move on.** An application can only ever be SUBMITTED, so applicants are stuck and staff can't decide.
- **No member record.** There's nothing to record an accepted, paying member.
- **Price can't change.** A database check pins the one price onto every stored row.

**GG8 failures spread to CCG:** an unavailable GG8 database fails the whole CCG build and breaks GG8 pages with a 500.

## What Changes

**Rate limiting:**
- **Trusted client IP.** The client IP is read from the right of `X-Forwarded-For` by a configured count of trusted proxies (`TRUSTED_PROXY_HOPS`, default 1). Enquiries, sign-in, the lab bridge and every limit use it.
- **One shared limiter for every public and account write.** It covers:
  - sign-in by password (per email and per IP, failures only)
  - registration
  - password-reset request (per IP and per email) and verification
  - email-change request
  - Google sign-in start
  - CCG enquiries
  - GG8 apply and withdraw

  Limits store only salted hashes, never raw IPs or emails. Refusals are `429` with `Retry-After` (JSON) or a "too many attempts" message (forms).
- **Sign-in lockout:** 5 failed attempts per email or 20 per IP in 15 minutes locks for the rest of the window.
  - A locked attempt is refused before the password is checked.
  - The answer is the same whether or not the email has an account.
  - `/login` and `/gg8/sign-in` share one count.
- **Duplicate GG8 applications** now count toward the 5-per-10-minutes limit.

**GG8 membership:**
- **Applications:** they move SUBMITTED → ACCEPTED, DECLINED or WITHDRAWN.
  - ADMIN and OWNER accept or decline. STAFF and EDITOR read only.
  - The applicant can withdraw.
  - Accepted and declined applicants are emailed. The copy is marked owner-to-confirm.
  - Reapplying is allowed after DECLINED or WITHDRAWN.
- **Memberships:**
  - Accepting an application creates the membership, and each account may hold only one live membership.
  - ADMIN and OWNER record payments by hand, in whole months at the plan price.
  - "Paid through" advances in Jakarta calendar months.
  - A membership reads as pending payment, active, lapsed or cancelled, worked out from its dates.
  - The site still takes no payment.
- **The apply page** shows the account's own application or membership state.
- **Prices:** each price is a plan that's added and never edited. Stored applications and memberships keep the price they were shown.
- **Audit:** every apply, withdraw, decision, payment, cancellation and erasure leaves an audit record that can't be edited.
- **Retention:** phone and message on declined or withdrawn applications are erased 12 months after the decision.
- **Staff pages:** the applications list gets pagination and a status filter, with decision controls. A new members page shows memberships, payments and cancel.

**GG8 failure isolation:**
- If the GG8 database is unreachable, the build continues with a warning.
- GG8 applying and staff pages answer "not open right now" (503 for endpoints) when the GG8 database is not configured, unreachable, or behind on migrations. CCG pages never depend on it.

**Not changed:**
- `/register` keeps telling a visitor that an email is already registered. The new limit bounds misuse.
- The old attempt tables (`lead_attempt`, `membership_attempt`) stay in place, unused. A later change drops them.

## Capabilities

### New Capabilities
- `request-rate-limits`: trusted client IP, the shared limiter and its per-action limits, sign-in lockout that reveals nothing, privacy of stored keys, refusal responses, and cleanup of old counts.
- `gg8-membership-lifecycle`: staff decisions, applicant withdrawal and reapplying, the membership record, hand-recorded payments and paid-through dates, membership states, the audit trail, and erasure of personal fields after retention.
- `gg8-membership-pricing`: plans are append-only, and stored applications and memberships keep the price that was shown.

### Modified Capabilities
- `gg8-membership`: four requirements change:
  - **"Applications are protected and acknowledged":** duplicates count toward the limit; "already a member" is refused.
  - **"A signed-in account can apply for the membership":** reapplying is allowed, and the plan/price reference is required.
  - **"Applications wait when the GG8 TC database is not set up":** now covers unconfigured, unreachable and schema-behind.
  - **"Staff read membership applications on the GG8 TC staff page":** pagination, filter, status and decision columns, and read versus decide roles.
- `hostinger-runtime`: added requirement that the site builds and serves when the GG8 database is unavailable.

## Impact

- **CCG database:** new `rate_limit_counter` table (migration `20261128000000_rate_limit`). No changes to existing tables.
- **GG8 database:** one expand-only migration, `20261202000000_lifecycle`. It:
  - adds the `membership_plan` (seeded, append-only), `membership`, `membership_payment` and `gg8_audit_event` tables
  - widens the application status, adds decision and erasure columns, and makes phone nullable
  - swaps the price CHECK for a plan foreign key

  Code currently running stays compatible during the deploy.
- **Code (`web/src/lib/`):**
  - New: `client-ip`, `rate-limit`, `gg8-availability`, `gg8-roles`, `membership-lifecycle`.
  - Changed: `http`, `session-service` (sign-in takes the request's client IP and enforces the lockout), `account-service`, `lead-service`, `membership-service`, `mailer`, `gg8-db`, `env`, `lab-bridge` (forwards the trusted IP).
- **Routes:**
  - Changed: `/login`, `/gg8/session`, `/register`, `/forgot-password`, `/reset-password`, `/account/email`, `/login/google`, `/api/v1/leads`, `/gg8/membership/applications`, `/gg8/membership/apply`, `/gg8/staff`.
  - New: `/gg8/membership/withdraw`, `/gg8/staff/applications/[id]/decision`, `/gg8/staff/members`, `/gg8/staff/memberships/[id]/payments`, `/gg8/staff/memberships/[id]/cancel`.
- **Build and ops:**
  - `scripts/migrate-gg8.mjs` no longer fails the build.
  - A new build step records the expected GG8 schema version.
  - New `pnpm gg8:retention`.
  - New optional env `TRUSTED_PROXY_HOPS`, whose value must be set from Hostinger's real proxy chain.
- **Docs:** `web/PRODUCT.md` and `web/.env.example`.
- **Follow-ups (not in this change):**
  - Drop `lead_attempt` and `membership_attempt`.
  - The same availability fence for the lab database.
  - Event sessions and the 48-seat limit.
  - Members-only GG8 content.
  - A separate GG8 staff role if the teams diverge.
