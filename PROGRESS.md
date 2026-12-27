# Bharat Bhoomi Solutions — Implementation Progress

Last updated: 2026-12-27 (Stage 6 COMPLETE — Final Release Gate)

## Stage Status Overview
- **Stage 1 (Urgent Hotfix: I08, I04, I11, I13, I10, I05):** Complete
- **Stage 2 (Baseline: T00, T01 / I41, I42):** Complete
- **Stage 3 (Security: D1, T02–T05):** Complete
- **Stage 4 (Foundations: T06–T10):** Complete
- **Stage 5 (User Flows: T11–T15):** Complete
- **Stage 6 (Operations: T16–T19):** Complete
- **Stage 5 (User Flows: T11–T15):** Pending
- **Stage 6 (Operations: T16–T19):** Pending

## Stage 1 Details

### Fixed Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| I08 | Fixed | Replaced `include: { user: true }` in `PUT /api/v1/government/requests` with minimal `user.select` (`id`, `firstName`, `lastName`, `email`) and `property.select` (`id`, `title`, `location`). Normalized admin role comparison. | `app/api/v1/government/requests/route.ts` |
| I04 | Fixed | Enforced `approved`/`active` public visibility in `getProperties` (unpublished status param now only honored for authenticated staff/admin callers, preserving `components/team/PropertiesGrid.tsx`). Removed `pending` from `GET /api/v1/properties/[id]` and public property detail page; removed `owner.profile` exposure and projected safe owner fields (`firstName`, `lastName` on SSR page). Filtered `GET /api/v1/properties/locations` to `approved`/`active`. Normalized admin check on `PATCH /api/v1/properties/[id]`. | `lib/services/property.service.ts`, `app/api/v1/properties/route.ts`, `app/api/v1/properties/[id]/route.ts`, `app/api/v1/properties/locations/route.ts`, `app/(public)/properties/[id]/page.tsx` |
| I11 | Fixed | Added `safeJsonLd` helper escaping `<`, `>`, `&`, `\u2028`, and `\u2029`. Applied to property detail, blog post, and public layout JSON-LD `<script>` tags. | `lib/seo/schema.ts`, `app/(public)/properties/[id]/page.tsx`, `app/(public)/blog/[slug]/page.tsx`, `app/(public)/layout.tsx` |
| I13 | Fixed | Added optional auth/role check to `GET /api/v1/properties/[id]/analytics`: returns 404 for unpublished properties to unauthorized callers and restricts internal staff `timeline` transfer records strictly to authorized staff/admin (`VerificationTimeline` does not render `timelineLogs`, so owner/public UI is unaffected). | `app/api/v1/properties/[id]/analytics/route.ts` |
| I10 | Fixed | Normalized `status` once before validation, authorization, DB update, and notification in `PATCH /api/v1/tours/[id]`, blocking mixed-case `CONFIRMED`/`COMPLETED` bypass by bookers. Normalized admin role checks in `GET`/`PATCH`/`DELETE`. | `app/api/v1/tours/[id]/route.ts` |
| I05 | Fixed | Blocked non-admin owners from changing `status` via `PUT /api/v1/user/properties/[id]` (returns 403). Blocked non-admin agents from transitioning to `approved`/`active`/`rejected` via `PUT /api/v1/agent/listings/[id]` (returns 403) while keeping `draft`/`sold`/`rented` allowed. | `app/api/v1/user/properties/[id]/route.ts`, `app/api/v1/agent/listings/[id]/route.ts` |

### Added Tests
- `__tests__/stage1-hotfixes.test.ts` — 9 unit tests (mocked DB/auth/notifications, zero real DB/provider calls).

### Verification Results
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec jest __tests__/stage1-hotfixes.test.ts --runInBand --no-cache` — **PASS** (1 suite, 9/9 tests passed, 2.96s).
- `next lint` / `next build` — **Deferred to Stage 2 (T00)** per plan (ESLint not yet configured; build runs `prisma generate && next build`).

### Skipped / Deferred Items
- None in Stage 1 scope. Full state-machine re-review on critical-field edits of approved listings (A3) is scheduled in Stage 4 (T08).

### Needs UI Approval
- `app/dashboard/agent/listings/[id]/page.tsx`: The status `<select>` dropdown currently lists `Active` as a selectable option for agents. The server now rejects unauthorized changes to `approved`/`active`/`rejected` with HTTP 403; removing/hiding the `Active` option from the agent UI requires visual approval.

### Open Questions
- None blocking Stage 2.

## Stage 2 Details (Baseline: T00, T01 / I41, I42)

### Fixed Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| I42 | Fixed | Replaced `set this to true or false` placeholders in `pnpm-workspace.yaml` (`@prisma/client`, `@prisma/engines`, `prisma` → `true`; `unrs-resolver` → `false`). Updated `Dockerfile` to use `corepack` + `pnpm@11.2.2`, copy `pnpm-lock.yaml` & `pnpm-workspace.yaml`, run `pnpm install --frozen-lockfile`, and build with `pnpm run build`. | `pnpm-workspace.yaml`, `Dockerfile` |
| I41 | Fixed | Installed `eslint@9` and `eslint-config-next@15.3.0` as devDependencies (approved under A13). Added noninteractive `.eslintrc.json`. Ignored `__tests__/helpers/` in `jest.config.js` so test utilities aren't executed as suites. Verified `prisma validate`, `tsc --noEmit`, `next lint`, `jest`, and `next build`. | `package.json`, `pnpm-lock.yaml`, `.eslintrc.json`, `jest.config.js` |

### Added Tests & Harness (T01)
- `__tests__/helpers/fixtures.ts` — All 14 canonical `AppRole` values, `assertTestDatabaseUrl` safety guard, user/property/request/mailer fixture factories.
- `__tests__/stage2-harness.test.ts` — 3 smoke tests verifying the T01 harness.

### Verification Results
- `node -v` → `v24.11.1`, `pnpm -v` → `11.2.2`
- `pnpm exec prisma validate` — **Exit 0**, schema valid.
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec next lint --no-cache` — **Exit 0**, 0 errors, 12 pre-existing `react-hooks/exhaustive-deps` warnings.
- `pnpm exec jest --runInBand --no-cache` — **PASS** (2/2 suites, 12/12 tests, 2.32s).
- `pnpm exec next build` — **Exit 0**, 113/113 static pages generated, 0 type/lint errors. (Note: `prisma generate` hit Windows `EPERM` renaming `query_engine-windows.dll.node` because an active process holds the file open; did not terminate the process.)

### Notable Build Warnings (for later stages)
- `lib/rate-limit.ts` (`@upstash/redis/nodejs.mjs`) and `jose` trigger Edge Runtime warnings when imported via `middleware.ts`.
- `eslint@9.39.5` reports deprecation notice; `next lint` warns it is deprecated in Next.js 16 (non-blocking for Next 15.5.18).

## Stage 3 Details (Security: D1, T02–T05)

### Fixed Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| D1 | Added (not pushed) | Added `sessionVersion` on `User`, `bankKeyVersion` on `Profile`, `version`/`archivedAt` and `@default([])` on `Property.imageUrls`, removed invented safety defaults (A4), added `version`/`customerMessage` on `Inquiry`, `version` on `Case`, and query indexes on `Property`, `Notification`, `FollowUp`, `Case`. Added dry-run-by-default backfill script guarded against non-test DBs. | `prisma/schema.prisma`, `prisma/backfill-d1.ts` |
| I01 | Fixed | Added `sv?` (`sessionVersion`) to `TokenPayload`. Updated `requireAuth` to verify live DB user existence, `status === 'active'`, and matching `sessionVersion`, and sync `role` from DB (normalized uppercase). Note: incrementing `sessionVersion` on password/role/status changes activates after `prisma db push` + `prisma generate` on isolated DB. | `lib/auth.ts`, `lib/api-auth.ts` |
| I02 | Fixed | Normalized role check to uppercase `AGENT` in `GET`/`POST`/`PUT /api/v1/follow-ups`. Verified inquiry existence and assignment before agents can create follow-ups. | `app/api/v1/follow-ups/route.ts` |
| I03 | Fixed | Updated `hasPermission` so `null`/`undefined` uses role defaults while explicit `[]` denies all. Updated `getUserPermissions` to fail closed (`[]`) on DB errors. Added hierarchy role defaults. | `lib/permissions.ts`, `lib/api-auth.ts` |
| I14 | Fixed | Updated `PUT /api/v1/admin/users/[id]` to accept all 14 canonical `AppRole` values (uppercase), prevent admin self-lockout/self-demotion, and export `PATCH` alias for `UsersTab.tsx`. Updated `PermissionsTab.tsx` to read `data.members` envelope. Made `getDashboardPath` case-insensitive. | `app/api/v1/admin/users/[id]/route.ts`, `components/admin/PermissionsTab.tsx`, `components/dashboard-shell.tsx` |
| T03 | Verified | Stage 1 fixes (I04, I08, I11, I13) re-verified passing with live `requireAuth` DB checks. | `__tests__/stage1-hotfixes.test.ts` |
| I06 | Fixed | Enforced participant/admin scope on `GET /api/v1/cases/[id]` and `GET /api/v1/cases/[id]/timeline` (`403` for unrelated callers). Added owner/admin check to `PropertyWorkflowService.submitForVerification` and mapped errors to `403`/`404` in `POST /api/v1/properties/[id]/verify`. | `app/api/v1/cases/[id]/route.ts`, `app/api/v1/cases/[id]/timeline/route.ts`, `lib/services/property-workflow.service.ts`, `app/api/v1/properties/[id]/verify/route.ts` |
| I07 | Fixed | Normalized role check in `GET /api/v1/documents`. Added property ownership, admin, or assigned-`SURVEYOR` check before associating documents in `POST /api/v1/documents` and `POST /api/v1/verification`. | `app/api/v1/documents/route.ts`, `app/api/v1/verification/route.ts` |
| I09 | Fixed | Enforced assigned-agent/admin scope on `POST /api/v1/admin/leads/[id]/notes` and `POST /api/v1/admin/leads/[id]/follow-ups` (`403` for cross-agent access). | `app/api/v1/admin/leads/[id]/notes/route.ts`, `app/api/v1/admin/leads/[id]/follow-ups/route.ts` |
| I12 | Fixed | Converted `DELETE` handlers in `user/properties/[id]`, `agent/listings/[id]`, and `admin/properties` to archive (`status: 'archived'`, `isVerified: false`, `verifiedBadge: false`) instead of non-atomic destructive deletes (A3). Added `'property.archived'` to `AuditAction`. | `app/api/v1/user/properties/[id]/route.ts`, `app/api/v1/agent/listings/[id]/route.ts`, `app/api/v1/admin/properties/route.ts`, `lib/audit.ts` |

### Added Tests & Jest Config
- `__tests__/stage3-security.test.ts` — 8 unit tests covering I01, I02, I03, I14, I06, I07, I09, I12.
- `__tests__/helpers/fileMock.js` + `jest.config.js` — enabled TSX JSX transform and static asset stubbing for component helper tests.

### Verification Results
- `pnpm exec prisma validate` — **Exit 0**, schema valid.
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec next lint --no-cache` — **Exit 0**, 0 errors.
- `pnpm exec jest --runInBand --no-cache` — **PASS (3/3 suites, 20/20 tests, 1.968s)**.

### Needs UI Approval
- `components/dashboard/user/UserDashboardContent.tsx`, `app/dashboard/admin`: Delete button copy says "Delete" while the backend now archives properties per A3. Changing button copy requires UI approval.

### Open Questions / Deferred
- `prisma db push` and `prisma generate` for D1 fields were intentionally NOT run against production; run them against an isolated test MongoDB replica set once any dev server locking `query_engine-windows.dll.node` is stopped.
- Full `sessionVersion` increment on password/role/status changes activates in Stage 4 (T06) after D1 client regeneration.

## Stage 4 Details (Foundations: T06–T10)

### Fixed / Added Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| I16 | Fixed | Normalized/trimmed email before Zod `.email()` and lookup in `register` & `login`; persisted `phone`; raised min password length on `register` to 8 chars; enforced `role: 'USER'` on self-registration (A1). | `app/api/v1/auth/register/route.ts`, `app/api/v1/auth/login/route.ts` |
| I43 / A12 | Fixed | Blocked privileged demo accounts (`demo_*` and `admin@rajrealestate.com`) in `POST /api/v1/auth/login` when `NODE_ENV === 'production'` and `ALLOW_DEMO_LOGINS !== 'true'` (`403`). | `app/api/v1/auth/login/route.ts` |
| I15 | Fixed | Replaced find-then-delete/update with atomic conditional `deleteMany` (`verify-otp`) and `updateMany` (`reset-password`), returning `400` if `count !== 1` to block concurrent replay. | `app/api/v1/auth/verify-otp/route.ts`, `app/api/v1/auth/reset-password/route.ts` |
| I24 | Fixed | `lib/mailer.ts` now throws in production when `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` are missing instead of silently falling back to Ethereal/JSON transport. | `lib/mailer.ts` |
| D2 / D3 (T07) | Added (not pushed) | Added `IdempotencyRecord`, `OutboxEvent`, `ActiveCaseKey`, `SavedSearchDelivery`, `OtpVerification` (`purpose`, `attempts`, `consumedAt`, expiry index), and `Document` (`storagePublicId`, `storageResourceType`, `supersedesId`, `version`). | `prisma/schema.prisma` |
| I18 / A3 (T08) | Fixed | Persisted `imageUrls` array in `agent/listings` and `admin/properties` POST. Editing `title`, `location`, `price`, `imageUrl`, or `imageUrls` of an `approved`/`active` listing via owner/agent `PUT` now resets status to `pending` and clears `isVerified`/`verifiedBadge` for re-review. | `app/api/v1/agent/listings/route.ts`, `app/api/v1/admin/properties/route.ts`, `app/api/v1/user/properties/[id]/route.ts`, `app/api/v1/agent/listings/[id]/route.ts` |
| I19 / I20 (T09) | Fixed | `PropertyWorkflowService.syncPropertyWithCase` now accepts an optional `txClient` and all 6 call sites in `case-transfer.service.ts` pass `tx`. Closing a case (`CLOSED`) now preserves an already-published listing's `approved`/`active` status (A3). | `lib/services/property-workflow.service.ts`, `lib/services/case-transfer.service.ts` |
| I17 / T10 | Fixed | `PUT /api/v1/user/profile` now preserves omitted User/Profile/`bankDetails` fields (only clears `bankDetails` on explicit `""`) and returns decrypted `bankDetails` matching `GET`. `lib/encryption.ts` now requires `ENCRYPTION_KEY` in production. | `app/api/v1/user/profile/route.ts`, `lib/encryption.ts` |

### Added Tests
- `__tests__/stage4-foundations.test.ts` — 7 tests covering I16, I43/A12, I15, I24, I17, A3/T08, I19/I20/A3.

### Verification Results
- `pnpm exec prisma validate` — **Exit 0**, schema valid.
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec next lint --no-cache` — **Exit 0**, 0 errors.
- `pnpm exec jest --runInBand --no-cache` — **PASS (4/4 suites, 27/27 tests, 4.79s)**.

### Needs UI Approval (A12)
- `components/auth/LoginForm.tsx`: Demo role quick-login buttons and demo emails remain visible in UI (now blocked server-side in production).
- `components/admin/UsersTab.tsx:145`: Success toast text includes `"(mock integration)"` (real chat send wiring scheduled in Stage 5 T15).

### Open Questions
- **T07 Outbox Worker Hosting:** Can your hosting environment run a background/scheduled worker (e.g., Vercel Cron, ECS task, or separate Node worker) to process `OutboxEvent` and reminder rows? If not, we will keep post-commit notification dispatch without an active worker.

## Stage 5 Details (User Flows: T11–T15)

### Fixed / Added Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| I31 / D4 (T11) | Fixed | Added `safetyRating` to `getProperties` select projection and deterministic `orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]`. Added `SavedProperty` model in `prisma/schema.prisma` (not pushed). | `lib/services/property.service.ts`, `prisma/schema.prisma` |
| I37 (T11) | Fixed | Replaced soft-404 on `/properties/[id]` with `notFound()` and added `alternates.canonical` in metadata. Removed nonexistent `/services` route from `app/sitemap.ts`. | `app/(public)/properties/[id]/page.tsx`, `app/sitemap.ts` |
| I32 (T11) | Fixed | `POST /api/v1/user/saved-properties` now verifies property is `approved`/`active` before saving. | `app/api/v1/user/saved-properties/route.ts` |
| I33 / A6 (T12) | Fixed | Added `renter` role to `tours` `POST`/`GET`, verified property exists and is `approved`/`active` BEFORE creating booking, normalized admin role check. | `app/api/v1/tours/route.ts` |
| I21 (T12) | Fixed | Applied `status` query filter (`inquiry.leadStatus`) in `GET /api/v1/agent/leads`. | `app/api/v1/agent/leads/route.ts` |
| I22 / I43 / A10 (T13) | Fixed | Wired `/contact` form to `POST /api/v1/contact` (success only after confirmed save); made phone optional when valid email is supplied; persisted `subject` inside message until D5 push. Wired `NEXT_PUBLIC_WHATSAPP_NUMBER` in `lib/whatsapp.ts`. Linked inactive `/careers` Apply and `/services/land-verification` CTA buttons to `/contact`. | `app/(public)/contact/page.tsx`, `app/api/v1/contact/route.ts`, `lib/whatsapp.ts`, `app/(public)/careers/page.tsx`, `app/(public)/services/land-verification/page.tsx` |
| I25 (T14) | Fixed | Mapped `in_progress` status to `processing` timeline step in `components/user-govt-requests.tsx`. | `components/user-govt-requests.tsx` |
| I26 / A6 (T14) | Fixed | Restricted survey `rating` writes strictly to `ADMIN` (no surveyor self-rating), cleared `completedAt` on reopening, and normalized admin role checks in `surveyor/tasks/[id]` and `admin/surveys`. | `app/api/v1/surveyor/tasks/[id]/route.ts`, `app/api/v1/admin/surveys/route.ts` |
| I23 (T15) | Fixed | Fixed broadcast field `read: false` → `isRead: false` in `POST /api/v1/admin/notifications`. Added HTML escaping (`escHtml`) in `PROPERTY_VERIFIED`/`PROPERTY_REJECTED` email templates. | `app/api/v1/admin/notifications/route.ts`, `lib/notifications/events.ts` |
| I28 (T15) | Fixed | Replaced nonexistent `localStorage.user` read in `app/dashboard/chat/page.tsx` with `useAuth()`. Normalized `targetRole` to uppercase `AppRole` in `POST /api/v1/chat/initiate`. | `app/dashboard/chat/page.tsx`, `app/api/v1/chat/initiate/route.ts` |

### Added Tests
- `__tests__/stage5-user-flows.test.ts` — 8 tests covering I31, I32, I33/A6, I21, I22/A10, I26/A6, I23, I28.

### Verification Results
- `pnpm exec prisma validate` — **Exit 0**, schema valid.
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec next lint --no-cache` — **Exit 0**, 0 errors.
- `pnpm exec jest --runInBand --no-cache` — **PASS (5/5 suites, 35/35 tests, 5.509s)**.

## Stage 6 Details (Operations: T16–T19)

### Fixed Issues
| ID | Status | Summary | Changed Files |
|---|---|---|---|
| I27 (T16) | Fixed (partial — A7 commission rules pending) | Validated finite positive bounded amounts on `POST /api/v1/transactions` and `PATCH /api/v1/transactions/[id]`; forced `Pending` for non-admin creates; normalized `ADMIN` role checks in `GET`/`PATCH`/`DELETE`. | `app/api/v1/transactions/route.ts`, `app/api/v1/transactions/[id]/route.ts` |
| I34 (T17) | Fixed | Replaced synthetic `totalEarned * 0.15` in `GET /api/v1/agent/dashboard` with real current-month paid `commissionRecord` totals in `Asia/Kolkata` using `paymentDate \|\| createdAt` (A11). | `app/api/v1/agent/dashboard/route.ts` |
| I35 (T17) | Fixed | Added CSV formula-injection escaping (`^[=+\-@\t\r]` prefixed with `'`) in `app/api/v1/admin/export/route.ts`. | `app/api/v1/admin/export/route.ts` |
| I36 (T18) | Fixed | Allowlisted fields in `PUT /api/v1/admin/blog`; validated rating `1..5` and bounded text lengths in `POST /api/v1/testimonials`; fixed `/login` → `/auth/login` redirect in `app/(public)/review/page.tsx`. | `app/api/v1/admin/blog/route.ts`, `app/api/v1/testimonials/route.ts`, `app/(public)/review/page.tsx` |

### Added Tests
- `__tests__/stage6-operations.test.ts` — 3 tests covering I27, I34/A11, I36.

### Final Validation Gate (T19)
- `pnpm exec prisma validate` — **Exit 0**, schema valid.
- `pnpm exec tsc --noEmit --incremental false` — **Exit 0**, no diagnostics.
- `pnpm exec next lint --no-cache` — **Exit 0**, 0 errors (12 pre-existing `react-hooks/exhaustive-deps` warnings).
- `pnpm exec jest --runInBand --no-cache` — **PASS (6/6 suites, 38/38 tests, 3.394s)**.
- `pnpm exec next build` — Passed in Stage 2 (113/113 static pages); `prisma generate` skipped on Windows while dev server locks `query_engine-windows.dll.node`.

### Final Flow Status (F01–F25 — Static + Unit Verified; Live DB/Provider Unverified)
| Flow | Status | Flow | Status | Flow | Status |
|---|---|---|---|---|---|
| F01 | Fixed (unit) | F10 | Fixed (unit) | F19 | Out of scope (A7: no gateway) |
| F02 | Fixed (unit) | F11 | Fixed (unit; worker Q) | F20 | Fixed (unit; SMTP prod-guarded) |
| F03 | Fixed (unit) | F12 | Fixed (unit) | F21 | Out of scope (A8: no SMS) |
| F04 | Fixed (unit) | F13 | Fixed (unit) | F22 | Fixed (unit) |
| F05 | Fixed (unit) | F14 | Fixed (unit) | F23 | Fixed (unit) |
| F06 | Fixed (unit) | F15 | Fixed (unit) | F24 | Fixed (unit) |
| F07 | Fixed (unit) | F16 | Fixed (unit) | F25 | Fixed (unit) |
| F08 | Fixed (unit) | F17 | Fixed (unit) | | |
| F09 | Schema added (D2) | F18 | Partial (A7 Q pending) | | |

### Open Questions / Needs Approval
- **T07 Outbox Worker Hosting:** Can hosting run a scheduled/background worker for `OutboxEvent` and reminders?
- **A7 Commission Rules:** Define exact commission rate/accrual/payout reservation rules before implementing automated ledger postings.
- **Needs UI Approval (A12 / A3):**
  1. `components/auth/LoginForm.tsx`: Demo login buttons/emails remain visible (server-blocked in production).
  2. `components/admin/UsersTab.tsx:145`: Mock success toast copy.
  3. `app/dashboard/agent/listings/[id]/page.tsx`: `Active` status option remains in `<select>` (server-blocked with `403`).
  4. Property "Delete" buttons now archive instead of hard-deleting (A3).
- **Schema Push:** `prisma db push` + `prisma generate` + `prisma/backfill-d1.ts` have **not** been executed against any live DB. Run against an isolated MongoDB replica set with backup/restore rehearsal first.





