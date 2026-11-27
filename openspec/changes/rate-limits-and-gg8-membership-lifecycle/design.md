## Context

See `proposal.md` (Why) for motivation and `specs/` for the behaviour contract.

Current state this design builds on (observed at `7ea1550`):

- **One Next.js 16.4 app, three Postgres databases:** CCG (`DATABASE_URL`, `src/lib/db.ts`), lab (`LAB_DATABASE_URL`), GG8 (`GG8_DATABASE_URL`, `src/lib/gg8-db.ts`, schema `prisma-gg8/`, migrated by `scripts/migrate-gg8.mjs`). Sessions (`ccg_session`, `AdminSession`) live in CCG, so every GG8 write already needs CCG.
- **Client IP:** `requestMeta()` (`src/lib/http.ts`) takes the leftmost `X-Forwarded-For` entry. It feeds `LeadService` and the lab bridge (`lab-bridge.ts:182`, which forwards it to the lab for the lab's own per-visitor limit).
- **Existing limits:**
  - `LeadService` counts rows in `lead_attempt` per salted IP hash (5 per 10 minutes).
  - `MembershipService` counts `membership_attempt` per account (5 per 10 minutes). That count sits inside the GG8 transaction, so a unique-violation rollback drops it.
  - `AccountService` limits codes: one per 60 s and 5 wrong tries per code.
  - Nothing limits `sessionService().login()`. It's called from `app/login/route.ts` and `app/(gg8)/gg8/session/route.ts`, and uses bcrypt with dummy-hash timing equalization.
  - Nothing limits `/register`, `/forgot-password` by IP, or `/login/google` start. (`/admin/login` only redirects to `/login`.)
- **GG8 schema** (`20261201000000_membership`):
  - `status` CHECK allows only `SUBMITTED`.
  - A partial unique index allows one SUBMITTED row per account.
  - `membership_plan_price` CHECK pins `('gg8-monthly', 5000000)` on every row.
  - `phone` is NOT NULL.
- **Build order:** `package.json` `build` runs `migrate.mjs` and `migrate-gg8.mjs` **before** `next build`, while the previous server is still serving. If `GG8_DATABASE_URL` is set and unreachable, `migrate-gg8.mjs` exits non-zero and fails the whole build.
- **Staff pages:** `/gg8/staff` loads every application and gates on `canReadLeads`.
- **Owner decisions** (confirmed 2026-11-27):
  - ADMIN and OWNER decide applications, record payments and cancel. STAFF and EDITOR read only.
  - Retention for declined and withdrawn applications is 12 months.
  - Lockout is 5 failures per email and 20 per IP in 15 minutes.
  - `/register` keeps its "already registered" wording.
  - Declined applicants get a short neutral email. All applicant copy is marked owner-to-confirm.

Read `web/AGENTS.md` and `web/node_modules/next/dist/docs/` before writing route or page code.

## Goals / Non-Goals

**Goals:**
- One limiter mechanism behind one interface. A new limited action is one row in a table plus one call.
- No limit that the client can forge or reset by itself.
- Every state change in GG8 is atomic, race-safe and audited, enforced by the database where it can express it.
- GG8 problems can't break the CCG build or the CCG pages.
- Every migration is expand-only, so the previous server keeps working during a deploy.

**Non-Goals:**
- Edge or CDN rate limiting, CAPTCHA, a WAF.
- Online payment, invoicing, receipts.
- Dropping `lead_attempt` and `membership_attempt` (a follow-up contract change).
- Lab database fencing, event sessions and seats, members-only content.

## Decisions

### D1. Client address = Nth entry from the right of `X-Forwarded-For`
New `src/lib/client-ip.ts`: `clientIp(req, hops = env().TRUSTED_PROXY_HOPS)`.
- Split XFF on commas and trim.
- If `hops > 0` and there are at least `hops` entries, return entry `[len - hops]`.
- Otherwise, if `hops > 0`, return `x-real-ip`.
- Otherwise return `"unknown"`.

`requestMeta()` delegates to it, so `LeadService` and `lab-bridge` pick it up unchanged. `env.ts` gains `TRUSTED_PROXY_HOPS`: an optional integer 0–5, default 1.

- *Why:* each proxy appends to the right, so entries from the client sit furthest left. Counting from the right by known hops gives the address the edge proxy saw.
- *Rejected:* the leftmost entry (today's bug, spoofable). Also rejected: `x-real-ip` first, which depends on proxy config we can't see.
- **Assumption to verify:** Hostinger runs one proxy in front of the Node app. Task 1.4 logs the header *shape* (entry count, no values) once on Hostinger to confirm it.

### D2. One DB-backed limiter with an approximated sliding window
New CCG table `rate_limit_counter(bucket, key_hash, window_start, count)`:
- PK `(bucket, key_hash, window_start)`
- an index on `window_start`
- `bucket` CHECK listing every bucket

New `src/lib/rate-limit.ts`:
- `RATE_LIMITS: Record<Bucket, { windowMs, max }>` holds the table in the request-rate-limits spec.
- `keyHash(bucket, value) = sha256(LEAD_IP_SALT + ":" + bucket + ":" + value)`. Emails are normalized first.
- `windowStart = floor(now / windowMs) * windowMs`
- `estimate = current + previous × (1 − (now − windowStart) / windowMs)`
- `peek(bucket, value)` is read-only. It returns `{ allowed: estimate < max, retryAfterSeconds }`.
- `hit(bucket, value)` increments atomically with raw SQL, then returns the post-increment decision:
  ```sql
  INSERT INTO rate_limit_counter (bucket, key_hash, window_start, count) VALUES ($1,$2,$3,1)
  ON CONFLICT (bucket, key_hash, window_start)
  DO UPDATE SET count = rate_limit_counter.count + 1 RETURNING count;
  ```
- `clear(bucket, value)` deletes that key's rows.
- **Pruning:** on about 2% of `hit` calls, run `DELETE … WHERE ctid IN (SELECT ctid … WHERE window_start < now() − 2 × maxWindow LIMIT 500)`.
- **Errors propagate.** The limiter lives in CCG, which every limited flow already needs. Failing open would hide an outage.
- **`retryAfterSeconds`:** seconds until the estimate drops below `max`, worked out from the previous window's decay. If the current window alone is at `max`, it's the time to the window's end.
- *Why:* durable across Hostinger restarts. O(1) rows per key per window, unlike today's one row per hit. Shared across workers. Smooths the double burst a fixed window allows at its edge.
- *Rejected:* an in-memory map (lost on restart, not shared if Next runs more than one worker). *Rejected:* Redis or Upstash (a new paid dependency at this volume). *Rejected:* keeping per-feature attempt tables (duplicated logic, unbounded growth, the rollback gap).
- *Note:* `LEAD_IP_SALT` keeps its name. Renaming it would break Hostinger's env. It's documented as the general hashing salt.

### D3. Sign-in protection inside `SessionService`
`login(email, password, meta: { ip: string })`. `meta` is **required**, so the compiler finds every caller.
1. `peek` both `login.email` and `login.ip`. If either refuses, return `{ ok: false, reason: "RATE_LIMITED", retryAfterSeconds }` **without** running bcrypt.
2. Run the existing lookup plus bcrypt, keeping the dummy-hash path.
3. On failure, `hit` both buckets and return `{ ok: false, reason: "INVALID" }`. On success, `clear(login.email)` and return the session.

The return type changes from `… | null` to a discriminated result. `/login` and `/gg8/session` map `RATE_LIMITED` to their own page with the too-many message.
- *Why:* one place to enforce; two forms can't drift. Peeking before bcrypt stops the limit being used to burn CPU.
- *Rejected:* limits in each route (they'd drift). *Rejected:* permanent account lockout (a denial-of-service lever). *Rejected:* counting successes (penalizes normal use).
- *Accepted trade-off:* anyone who knows an email can lock its password sign-in for up to 15 minutes. Google sign-in and reset use separate buckets, so the owner always has a way in.

### D4. Other surfaces use the same limiter

| Surface | Change |
|---|---|
| `/register` POST | `hit(register.ip)` first. Over the limit: re-render the form with `too_many` (429), no account created. |
| `/forgot-password` POST | `hit(reset.request.ip)` and `hit(reset.request.email)`. Over either: skip the send, but show the **same** response page. |
| `/reset-password` POST | `peek(reset.verify.ip)` first. Over the limit: too-many message, code not checked. On `INVALID_CODE`, `hit(reset.verify.ip)`. |
| `/account/email` POST | `hit(email-change.account)` before `requestEmailChange`. |
| `/login/google` GET | `hit(google.start.ip)`. Over the limit: 303 to `/login?error=too_many`, no Google redirect. (`/admin/login/google` gets the same, if it still starts a flow; otherwise it's untouched.) |
| `LeadService.submit` | Replace the `lead_attempt` insert-and-count with `hit(lead.ip)` before the transaction. `lead_attempt` is no longer written. |
| `MembershipService.submit` | `hit(gg8.apply.account)` **before** the GG8 transaction and before the verdict, so invalid, duplicate and honeypot posts all count. `membership_attempt` is no longer written. |
| Withdraw | `hit(gg8.withdraw.account)`. |

JSON responses add `Retry-After`. Form posts add `error=too_many&wait=<minutes>`, and the message comes from a fixed code, never from query text.

### D5. GG8 availability fence
- **Build:** new `scripts/gg8-schema-version.mjs`, run before `next build`. It writes `src/generated/gg8-schema-version.ts`, which exports `GG8_EXPECTED_MIGRATION` (the newest folder name in `prisma-gg8/migrations`).
- **Build:** `scripts/migrate-gg8.mjs` returns exit 0 on a failed migrate when the URL is set, printing `GG8 TC database migration failed: <status>; GG8 applications will show as not open`.
- **Runtime:** new `src/lib/gg8-availability.ts` → `gg8Availability(): Promise<"OPEN" | "NOT_CONFIGURED" | "UNREACHABLE" | "SCHEMA_BEHIND">`.
  - It runs `SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name DESC LIMIT 1` with a 3 s timeout.
  - The result is cached per process for 60 s (a failure for only 10 s, so recovery shows quickly).
  - It returns `OPEN` only when that name ≥ `GG8_EXPECTED_MIGRATION`.
- **Who calls it:** `membershipService()` and the new lifecycle service are reached only after `OPEN`. The apply page, the applications and withdraw endpoints, `/gg8/staff`, `/gg8/staff/members` and the staff action endpoints all check it.
  - Public GG8 pages don't touch the GG8 database.
  - CCG code never imports `gg8-availability`; a unit test greps `(ccg)/` and CCG libs for the import.
- *Why:* an outage or a failed migration degrades GG8 only, and a schema the code wasn't built for is never queried.
- *Rejected:* failing the build (couples the CCG deploy to GG8). *Rejected:* skipping the version check (a GG8 query against an old schema gives a 500).

### D6. GG8 migration `20261202000000_lifecycle` (expand-only)
It must sort after `20261201000000_membership`. The steps, in one migration file:

1. **Plans.** Create `membership_plan(code TEXT PK, name TEXT NOT NULL, price_idr INT NOT NULL CHECK (price_idr > 0), currency CHAR(3) NOT NULL DEFAULT 'IDR', created_at TIMESTAMP(3) NOT NULL DEFAULT now(), UNIQUE (code, price_idr))`.
   - Seed `('gg8-monthly', 'Grand Golf Business Training Club Membership', 5000000)`.
   - Trigger `membership_plan_append_only`: `BEFORE UPDATE OR DELETE … RAISE EXCEPTION`.
2. **Price reference.** `ALTER membership_application ADD CONSTRAINT membership_application_plan FOREIGN KEY (plan_code, price_idr) REFERENCES membership_plan(code, price_idr)`, then `DROP CONSTRAINT membership_plan_price`.
3. **Statuses and decisions.**
   - Status CHECK becomes `IN ('SUBMITTED','ACCEPTED','DECLINED','WITHDRAWN')`.
   - Add `decided_at TIMESTAMP(3)`, `decided_by_account_id UUID`, `decided_by_name TEXT`, `decision_note TEXT CHECK (char_length ≤ 1000)`, `decision_email_status TEXT CHECK IN ('PENDING','SENT','FAILED')`.
   - CHECK `(status = 'SUBMITTED') = (decided_at IS NULL)`.
   - CHECK `decided_by_account_id IS NULL OR status IN ('ACCEPTED','DECLINED')`. A withdrawal records `decided_at` but no staff decider.
4. **Erasure.**
   - Add `redacted_at TIMESTAMP(3)`; `phone` DROP NOT NULL.
   - Replace `membership_application_phone` with `phone IS NULL OR char_length(phone) BETWEEN 1 AND 40`.
   - CHECK `(redacted_at IS NULL) = (phone IS NOT NULL)`.
   - CHECK `redacted_at IS NULL OR status IN ('DECLINED','WITHDRAWN')`.
5. **`membership`.**
   - Columns: `id UUID PK`, `account_id UUID NOT NULL`, `account_name`, `account_email`, `application_id UUID NOT NULL UNIQUE REFERENCES membership_application(id)`, `plan_code`, `price_idr` (composite FK to plan), `accepted_at`, `paid_through DATE`, `cancelled_at`, `cancelled_by_account_id`, `cancelled_by_name`, `cancel_note CHECK ≤ 1000`, `created_at`.
   - Partial unique `membership_one_live ON (account_id) WHERE cancelled_at IS NULL`.
6. **`membership_payment`.**
   - Columns: `id`, `membership_id REFERENCES membership(id)`, `months INT CHECK BETWEEN 1 AND 12`, `unit_price_idr INT`, `amount_idr INT`, `paid_on DATE`, `reference TEXT CHECK char_length BETWEEN 1 AND 120`, `recorded_at`, `recorded_by_account_id`, `recorded_by_name`.
   - CHECK `amount_idr = months * unit_price_idr`.
7. **`gg8_audit_event`.**
   - Columns: `id`, `at`, `actor_account_id UUID NULL` (NULL = system), `actor_name TEXT`, `action TEXT CHECK IN ('APPLY','WITHDRAW','ACCEPT','DECLINE','PAYMENT','CANCEL','REDACT')`, `application_id UUID NULL`, `membership_id UUID NULL`, `detail TEXT CHECK ≤ 500`.
   - Trigger `gg8_audit_append_only` refuses UPDATE and DELETE.
8. **Indexes:** `membership_application(status, created_at)`, `membership(account_id)`, `membership_payment(membership_id)`, `gg8_audit_event(at)`.

Prisma's `prisma-gg8/schema.prisma` mirrors all of this. CHECKs and triggers stay in SQL, as they do today. `unit_price_idr` equals the membership's `price_idr`; the service sets it, and a test asserts it.

**Compatibility with the old server during deploy:**
- It inserts `status = 'SUBMITTED'`, `('gg8-monthly', 5000000)` (satisfied by the seed), a non-null phone and a null `decided_at`. All new CHECKs hold.
- It never reads the new tables.
- It still writes `membership_attempt`, which stays.

*Rejected:* a CHECK listing every (plan, price) pair (edited in place forever). *Rejected:* a bare price column (silent drift). *Rejected:* a stored membership status column (it goes stale the day a month passes — D8).

### D7. Lifecycle service
New `src/lib/membership-lifecycle.ts`, built in `services.ts` only when `gg8Availability()` is `OPEN`. Every write is one GG8 `$transaction` containing the guarded change plus its audit event.

- **`decide(actor, applicationId, ACCEPT | DECLINE, note?)`:**
  - `UPDATE membership_application SET status, decided_at, decided_by_* , decision_note, decision_email_status = 'PENDING' WHERE id = $1 AND status = 'SUBMITTED'`. If the row count isn't 1 → `ALREADY_DECIDED`.
  - ACCEPT also inserts `membership` from the application's snapshot and plan. A `membership_one_live` violation (P2002) → `ALREADY_MEMBER`, and the transaction rolls back.
  - After commit: `mailer.sendMembershipDecision`, then update `decision_email_status`.
- **`withdraw(account)`:** a guarded update on the account's SUBMITTED row. It sets `status = 'WITHDRAWN'` and `decided_at`, with no decider. Zero rows → `NOTHING_TO_WITHDRAW`.
- **`recordPayment(actor, membershipId, { months, paidOn, reference })`:**
  - `SELECT … FOR UPDATE` the membership, and refuse if it's cancelled.
  - `base = max(paid_through, endOfMonth(paidOn − 1 month))`, then `paid_through = endOfMonth(base + months)`, in Asia/Jakarta calendar terms.
  - Insert the payment with `unit_price_idr = price_idr` and `amount_idr = months × price_idr`.
- **`cancel(actor, membershipId, note?)`:** `UPDATE … WHERE id = $1 AND cancelled_at IS NULL`. Zero rows → `ALREADY_CANCELLED`.
- **`membershipState(m, todayJakarta)`:** a pure function. CANCELLED if `cancelled_at`, else PENDING_PAYMENT if `paid_through` is null, else ACTIVE if `paid_through ≥ today`, else LAPSED. `todayJakarta` comes from `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' })`.
- **`accountView(accountId)`:** latest application plus live membership. It drives the apply page (gg8-membership-lifecycle "The apply page shows the account's own state").
- **`isActiveGg8Member(accountId)`:** a seam for future members-only content; no caller yet.

`MembershipService.submit` gains the check "live membership exists → `ALREADY_MEMBER` (409)", and writes the APPLY audit event in its transaction.

### D8. Derived membership state, no stored status
State is computed from `paid_through` and `cancelled_at` on read. *Why:* there's no job to flip ACTIVE to LAPSED at midnight, and a stored status would be wrong from the first missed update.

### D9. Roles
New `src/lib/gg8-roles.ts`:
- `canReadGg8(role)` = STAFF, EDITOR, ADMIN, OWNER
- `canDecideGg8(role)` = ADMIN, OWNER

Pages use them to show controls. Every staff action handler re-checks `canDecideGg8` itself, plus same-origin and availability, so it never trusts the page. *Rejected:* reusing `canReadLeads` for decisions (it would let STAFF move money, against owner decision 1).

### D10. Staff routes and pages (unstyled semantic HTML)

| Route | Kind |
|---|---|
| `/gg8/staff` | Pages via `?page=` (50 per page, `skip`/`take`) and `?status=` (validated against the four statuses). Accept/decline forms only for `canDecideGg8`. Runs the retention pass first. |
| `/gg8/staff/members` | Memberships with derived state, paid-through date and payments. Payment and cancel forms only for `canDecideGg8`. |
| `/gg8/staff/applications/[id]/decision` | POST |
| `/gg8/staff/memberships/[id]/payments` | POST |
| `/gg8/staff/memberships/[id]/cancel` | POST |
| `/gg8/membership/withdraw` | POST |

Every POST:
1. Same-origin check → 403.
2. Session → 401, or a 303 to `/gg8/sign-in`.
3. Role → 403.
4. Availability → 503.
5. Action.
6. JSON code, or a 303 back with `?done=` / `?error=` codes.

Error messages come from fixed maps, never from query text.

### D11. Retention
`redactExpired(now)` updates up to 100 rows: `SET phone = NULL, message = NULL, redacted_at = now WHERE status IN ('DECLINED','WITHDRAWN') AND redacted_at IS NULL AND decided_at < now − 12 months`. Each row gets a REDACT audit event (actor NULL = system), all in one transaction.
- It runs at the start of `/gg8/staff`, so staff traffic drives it.
- `pnpm gg8:retention` (new `scripts/gg8-retention.mjs`) loops it until no rows are left, for operators.

*Rejected:* cron. No scheduler is confirmed on Hostinger; switch to one if it exists.

### D12. Mail
`Mailer` gains `sendMembershipDecision({ to, name, decision, planName, priceLabel })`. It uses the same transport and log fallback as the existing mails, sends plain text plus simple HTML, and contains no payment details. The copy lives in `gg8-membership-copy.ts`, marked `// owner to confirm`.

## Risks / Trade-offs

- **[Risk] `TRUSTED_PROXY_HOPS` is wrong for Hostinger.** Too high: every request keys on the proxy's own address, so everyone shares one limit. Too low: the client can spoof again. → Mitigation: the default is 1, and task 1.4 verifies the entry count on Hostinger before the setting is relied on. The value is documented in PRODUCT.md.
- **[Risk] Shared offices or NAT trip the per-IP limits.** → The per-IP sign-in limit (20) is four times the per-email limit. The others are per account or generous.
- **[Risk] Email lockout used as harassment.** → Time-boxed to 15 minutes, and Google and reset remain. Accepted (D3).
- **[Risk] The limiter adds a write to every limited request.** → One indexed upsert. Load is negligible at this traffic.
- **[Risk] The GG8 migration fails halfway.** → Prisma runs each migration file in a transaction on Postgres. A failure leaves the schema at `20261201000000`, the fence reports `SCHEMA_BEHIND`, and GG8 applications show as not open. CCG is unaffected.
- **[Risk] The fence caches "OPEN" while the database drops.** → GG8 queries still fail fast. Handlers catch connection errors and map them to 503, and the cache expires within 60 s.
- **[Trade-off] Name and email snapshots are kept after retention.** That's the minimum record of who applied. A CCG account deletion flow doesn't exist yet.
- **[Trade-off] Opportunistic retention is late when staff don't open `/gg8/staff`.** → `pnpm gg8:retention` exists for operators.

## Migration Plan

1. **Deploy** (a normal Hostinger build):
   - `migrate.mjs` applies `20261128000000_rate_limit`. That's additive; the old server doesn't use it.
   - `migrate-gg8.mjs` applies `20261202000000_lifecycle`, which is expand-only and compatible with the old server (D6).
   - `gg8-schema-version.mjs` records the expected migration, then `next build` runs, then the restart.
2. **Set `TRUSTED_PROXY_HOPS`** after the header-shape check (task 1.4). Until then, the default of 1 applies.
3. **Rollback:** redeploy the previous build. Both migrations are additive, so the old code runs against them.
   - If GG8's schema must also be reverted, a manual down script drops the triggers, `gg8_audit_event`, `membership_payment`, `membership`, the new columns and CHECKs and the plan FK, restores the `membership_plan_price` CHECK, and drops `membership_plan`.
   - **Before running it:** delete or export non-SUBMITTED applications, and refill or delete redacted phones, or the restored CHECKs fail.
4. **Follow-up contract change:** drop `lead_attempt` and `membership_attempt` once no deployed build writes them.

## Open Questions

- The exact applicant email wording for acceptance and decline. Copy only, marked owner-to-confirm.
- Whether Hostinger offers a scheduler. If yes, a later change can move retention and pruning onto it, with no spec change.
