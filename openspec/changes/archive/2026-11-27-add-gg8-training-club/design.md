## Context

See `proposal.md` (Why) for motivation and `specs/` for the behaviour contract.

What exists today, and what this design builds on:

- **One Next.js 16.4 app in `web/`, one Postgres database, one session.** `AdminUser` holds every role (OWNER/ADMIN/EDITOR/STAFF/MEMBER). `AdminSession` is read through `currentAdmin()` (server components) and `adminFromRequest()` (route handlers) in `web/src/lib/admin-auth.ts`, behind the `ccg_session` HttpOnly cookie. `/account` and `/admin` gate inside the page with `redirect()`. There is no middleware/proxy.
- **Sign-in** (`app/login/route.ts`, `app/register/route.ts`, `app/login/google/{route,callback/route}.ts`) always lands on `homeForRole(role)`. The Google round trip keeps `state.nonce` in the `ccg_oidc` cookie, scoped to `/login/google`. Redirects use `seeOther()` / `publicUrl()` from `lib/http.ts`, which resolve against `PUBLIC_SITE_URL`. That was the fix for bind-address redirects in commit `c20ffd1`.
- **Enquiries**: `LeadService.submit()` (`lib/lead-service.ts`) is a pure verdict (honeypot → consent → zod schema), then one transaction (`LeadAttempt` insert + IP-window count + `Lead` insert), then the Resend notice outside the transaction. The interest list comes from `publish-gate.ts` and is mirrored by the `lead_interest` CHECK ("change both in one commit"). `LeadForm` posts to `/api/v1/leads` with a hardcoded URL and enhances with `fetch`.
- **Static GitHub Pages build** (`GITHUB_PAGES=1`, `output: "export"`): `.github/workflows/pages.yml` deletes every `route.ts` and `src/app/{account,admin,login,api}` before building. `SiteNav` is a client component with a fixed `LINKS` list.
- **Hostinger** runs the standalone server. Past breakages came from a second `listen()` (`d380727`) and install/hoisting (`4dd3ecc`, `d3b7893`), and a build failed typecheck after green tests (`540fca6`). `G:` is exFAT, so tests and builds run on the NTFS copy `C:\Users\Draven Chen\src\ccg-public-web`.
- `web/AGENTS.md` warns that this Next version differs from training data. Implementers read `web/node_modules/next/dist/docs/` for `redirect`, `cookies`, layouts and dynamic rendering before writing pages.

## Goals / Non-Goals

**Goals:**
- One authorization seam for GG8, so a future "invited members only" rule is a one-function change.
- Reuse the existing session, enquiry pipeline, mailer and staff inbox. No parallel systems.
- Make open redirects structurally impossible in the new return-to path.
- Keep the GitHub Pages export and the Hostinger build working unchanged apart from the prune line.

**Non-Goals:**
- Visual design of any kind (emblem, palette, layout, motion). Pages are semantic HTML with no new CSS.
- Event registration, capacity, payments, check-in, golf pairings, post-event surveys.
- A GG8 membership table, invites, tiers or approval.
- A CMS for GG8 copy.
- Any change to CK Virtual Lab, the lab assertion, or role-grant rules.

## Decisions

### D1. GG8 is a route segment in the existing app
`web/src/app/gg8/` holds `layout.tsx`, `page.tsx`, `contact/page.tsx` and `enquiries/route.ts`. It uses the same database and the same `ccg_session`.
- *Why:* no new process, port or cookie scope. That avoids the Hostinger listen/hoist failure class.
- *Rejected:* a subdomain or separate app (second server and second cookie domain). Also rejected: a GG8 user table, which the `public-account` design already turned down because it means duplicate user concepts and dual cookies.

### D2. Access policy lives in one module and is enforced at both layers
New `web/src/lib/gg8-access.ts`:
- `canEnterGg8(user: AdminUser | null): boolean` returns `user !== null` today.
- `requireGg8Member(path)` is for server components. It calls `currentAdmin()`, and when access is refused it calls `redirect("/login?next=" + path)`.
- `gg8MemberFromRequest(req)` is for route handlers and wraps `adminFromRequest()`.

**Each** GG8 page calls the gate with its own path. `app/gg8/layout.tsx` does not gate: a layout doesn't re-run on client navigation and doesn't know the child path, and in practice its redirect wins the race, so a layout gate with a fixed `/gg8` sent `/gg8/contact` back to `/gg8` after sign-in. The layout only sets robots. `enquiries/route.ts` checks on its own. It never trusts that the page gate ran.

A page `redirect()` answers 307 in this Next version (only Server Actions and route handlers using `seeOther()` give 303). The anonymous page redirect is therefore 307, the same as `/account` and `/admin`. Sign-in, registration, the Google callback and the enquiry handler are route handlers and keep 303.

Next emits static `metadata` even in a redirect response, so GG8 pages use `generateMetadata` through `gg8Metadata()`: a signed-in account gets the GG8 title and description, a signed-out request gets only `noindex, nofollow`.
- *Why:* matches how `/account` and `/admin` already gate, and needs no middleware.
- *Rejected:* a Next `middleware`/`proxy` matcher. There's no precedent here, it would still need a DB session read, and the project's Next version differs. The page-level check is the documented pattern in this codebase.

### D3. Return-to uses an exact allowlist, carried through every sign-in path
New `web/src/lib/return-to.ts`:
- `RETURN_PAGES = ["/gg8", "/gg8/contact"] as const`
- `safeNext(raw: unknown): ReturnPage | null` accepts only a string that strictly equals an entry, with no query, fragment, encoding or normalization.
- `landingFor(role, next)` returns `next ?? homeForRole(role)`.

How each sign-in path carries it:
- **`/login`, `/register`:** GET reads `?next=`, validates it, and renders it as a hidden input. The register link carries it, and so does the login link on register. POST validates again. On failure (401, or a register error) the page re-renders with the hidden input, so a retry keeps it. A GET from an already signed-in user redirects to `landingFor`.
- **Google:** `/login/google?next=/gg8` validates, then stores the cookie as `${state}.${nonce}.${next ?? ""}`. The values are base64url, so they never contain `.`, and the cookie keeps the same path and TTL. The callback splits it, **re-validates** `next`, and redirects to `landingFor`. The login page's Google link carries `?next=`.
- All redirects still go through `seeOther()`, so the host is always `PUBLIC_SITE_URL`.
- *Why:* exact match leaves no parsing ambiguity to exploit.
- *Rejected:* a "starts with `/`" or "starts with `/gg8`" prefix check (`//evil`, `/\evil` and `/gg8/../admin` get past naive versions). Also rejected: storing `next` in a server session, because there's no pre-auth session to hang it on.

### D4. GG8 enquiries are leads with a channel
Schema delta in one migration, `prisma/migrations/20261127000000_gg8_channel/migration.sql`:

```sql
ALTER TABLE "lead" ADD COLUMN "channel" TEXT NOT NULL DEFAULT 'CCG';
ALTER TABLE "lead" ADD COLUMN "account_id" UUID NULL
  REFERENCES "admin_user"("id") ON DELETE SET NULL;
ALTER TABLE "lead" ADD CONSTRAINT "lead_channel" CHECK ("channel" IN ('CCG','GG8'));
ALTER TABLE "lead" DROP CONSTRAINT "lead_interest";
ALTER TABLE "lead" ADD CONSTRAINT "lead_interest" CHECK ("interest" IN
  ('leadership-advisory','group-coaching','premium-coaching','general',
   'gg8-event','gg8-partnership','gg8-general'));
ALTER TABLE "lead" ADD CONSTRAINT "lead_channel_interest"
  CHECK (("channel" = 'GG8') = ("interest" LIKE 'gg8-%'));
CREATE INDEX "lead_channel_created_at_idx" ON "lead" ("channel", "created_at");
```

The Prisma model changes to match:
- `Lead.channel String @default("CCG")`
- `Lead.accountId String? @map("account_id") @db.Uuid` with relation `account AdminUser? @relation(fields: [accountId], references: [id], onDelete: SetNull)`
- `AdminUser.leads Lead[]`
- `@@index([channel, createdAt])`

`publish-gate.ts` gains `GG8_INTEREST_CODES = ["gg8-event","gg8-partnership","gg8-general"] as const` and `isGg8Interest()`, with the same "change both in one commit" comment.

`LeadService` keeps `submit(input, meta)` for CCG, unchanged in behaviour, and gains `submitGg8(input, meta, account)`:
- A separate pure verdict, `judgeGg8Input`: honeypot → consent → zod schema with `interest` from the GG8 list and **no name/email fields**.
- Name and email come from `account`, plus `accountId: account.id`, `channel: "GG8"`.
- The same transaction runs: the shared `LeadAttempt` IP window, so CCG and GG8 posts count together.
- Then the same mail call. `LeadNotice` gains `channel`, and the subject becomes `GG8 enquiry (Golf Group 8 Training Club): <interest>` for GG8, while CCG stays `Website enquiry: <interest>`.
- The CCG schema's `interest` refine stays `general | isPublicPath`, so GG8 codes are rejected on `/api/v1/leads`.
- *Why:* one inbox, one rate limit, one honeypot/consent path, one mail status. The DB CHECK makes a mixed row impossible even if code drifts.
- *Rejected:* a `gg8_enquiry` table, which duplicates every protection. Also rejected: GG8 as a fourth program code, which breaks the PRODUCT.md "exactly three public programs" rule and the `program_code` CHECK. And rejected: deriving the channel from the interest prefix alone, because an explicit column keeps staff filtering and future channels simple and indexable.

### D5. Enquiry handler contract
`app/gg8/enquiries/route.ts` POST runs these checks in order:
1. `isSameOrigin` fails → 403.
2. No GG8 member → 401 JSON, or for an HTML form, 303 `/login?next=/gg8/contact`.
3. Parse the HTML form (via a `fromForm` like the public route, without name/email) or the JSON body.
4. Call `submitGg8`.
5. Respond: JSON 202 / 400 / 429 (with `Retry-After`), or for an HTML form, 303 `/gg8/contact?lead=sent|<ERROR>`.

`LeadForm` gains optional `action` (default `/api/v1/leads`) and `identity` props. When `identity` is set it renders the sender as text and omits the name/email inputs. The same component stays in use, without a fork.

### D6. Naming is data
New `web/src/lib/gg8-brand.ts` exports:

```ts
GG8_NAMES = {
  short: "GG8 TC",
  full: "GG8 Training Club",
  tagline: "Go Go Training Club",
  formal: "Golf Group 8 Training Club",
  formalAlt: "Golf 8 (Business) Training Club",
  motif: "Golden G8 Gate",
}
```

Pages, the nav, the account link, metadata and mail import from it. A unit test greps `web/src/` for the literal variants and fails if they appear outside `gg8-brand.ts`. `gg8-copy.ts` references names via the import.
- *Why:* the naming architecture (which name in which room) becomes enforceable instead of a style note.

### D7. Fixed copy, transcribed
New `web/src/content/gg8-copy.ts` mirrors `deck-copy.ts`. It holds structured arrays for pillars, why-this-event, the agenda (with the deck's "Draft agenda – dapat disesuaikan dengan venue dan format golf" caveat), training steps and themes, golf format, and partnership roles. Text is verbatim from `CCG_SWA_Business_Training_Golf_Event.pptx` slides 2–11, keeping its English/Bahasa mix until the owner decides otherwise. Pages render it as headings, lists and `<ol>` for the agenda, with no class names beyond existing wrappers.

### D8. Rendering, indexing and the static export
- GG8 pages read cookies, so they render dynamically. They must not use `"use cache"` or `generateStaticParams`.
- The layout's `metadata` sets `robots: { index: false, follow: false }`. Each page's `generateMetadata` adds the title and a description using `GG8_NAMES.formal`, for signed-in accounts only (D2).
- `pages.yml` "Keep the public pages" adds `src/app/gg8` to the `rm -rf` list.
- `SiteNav` gains an optional `gg8` prop. The root layout, a server component, passes `gg8={process.env.GITHUB_PAGES !== "1"}`, so the static build renders no GG8 link. The client bundle never reads a non-`NEXT_PUBLIC_` env var.

### D9. Staff view
`app/admin/page.tsx` shows a Channel column and accepts `?channel=CCG|GG8`. Any other value means all. The filter and count are passed to the existing paginated `findMany`/`count`. Read access stays `canReadLeads`.

## Risks / Trade-offs

- **[Risk] A future GG8 page forgets the gate.** → Mitigation: the per-page gate (D2), and a test that walks every `page.tsx`/`route.ts` under `app/gg8/` and asserts an anonymous page redirects to sign in with its own path (307 at runtime), shows no GG8 metadata, and an anonymous handler gets 401.
- **[Risk] Open redirect via `next`.** → Mitigation: the exact allowlist (D3), validated at both ends of every path including the Google callback, plus unit tests for `//`, `/\`, absolute, encoded, and dot-segment inputs.
- **[Risk] The interest CHECK drop/re-add briefly allows any value inside the migration.** → It runs in the migration's transaction, so there's no window outside it. Existing rows all satisfy the new CHECKs (CCG interests, channel default CCG).
- **[Risk] Pages build breaks because `gg8/` imports server-only modules.** → Mitigation: the prune step removes the folder, and a task builds with `GITHUB_PAGES=1` and asserts no `gg8` output.
- **[Trade-off] A shared IP rate limit means heavy CCG traffic from one IP can throttle GG8 from that IP.** Acceptable at this volume, and it keeps one limiter. A per-account limit can come later.
- **[Trade-off] Deck copy includes Bahasa Indonesia.** It's kept verbatim pending an owner decision. Changing it later is a copy-only edit.
- **[Trade-off] The first GG8 visit costs a sign-in round trip even for MEMBERs with an expired session.** That's inherent to the gate.

## Migration Plan

1. Apply the migration (`prisma migrate deploy`, already part of the Hostinger build). It is additive and backward compatible: old code ignores the new columns, and the `channel` default covers old inserts.
2. Deploy the app.
3. **Rollback:** redeploy the previous build. If the schema must go too, run a down migration that deletes `channel = 'GG8'` rows (or exports them first), drops `lead_channel_interest`, `lead_channel`, the index and both columns, and restores the original `lead_interest` CHECK.

## Open Questions

- Event date, venue and golf course: copy-only additions to `gg8-copy.ts` once supplied.
- Whether SWA staff should receive GG8 partnership enquiries. This would add a mail recipient, with no schema change.
- Whether GG8 narrows to invited members later. That would change `canEnterGg8` only, plus a future spec.
- Whether to keep the deck's English/Bahasa Indonesia mix or go English-only. Copy-only.
