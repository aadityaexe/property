# Bharat Bhoomi Solutions — implementation and verification plan

Audit date: 2026-12-27. Phase: analysis only. No application, configuration, schema, dependency or UI changes have been made as part of this plan.

**Release recommendation:** address the P0 authorization and data-exposure findings before treating the platform as ready for production. This is a static-code conclusion, not a claim that production has been exploited. Runtime deployment, database contents and provider delivery remain **Unverified**.

**UI freeze:** preserve layout, styling, colors, spacing, typography, animations, copy and component appearance. Connect existing controls and repair logic, validation, data, APIs and state only. Reuse existing errors, toasts, loading indicators and dialogs without changing their copy. Where those cannot represent a required state, obtain the approval in section 10. All proposed schema snippets below are documentation, not applied changes.

## 1. Project overview, evidence and verification limits

### Architecture and folder map

The application uses Next.js App Router, React, TypeScript, Prisma with MongoDB, JWT authentication, Cloudinary uploads and Nodemailer. Dependencies and scripts are declared in `package.json:5`; MongoDB is configured in `prisma/schema.prisma:5`; the shared Prisma client is in `lib/db.ts:7`; authentication entry points are `lib/auth.ts:9` and `lib/api-auth.ts:12`.

| Area | Contents and audit coverage |
|---|---|
| `app/(public)` | Home, property search/detail, rent, services, blog, contact, reviews, careers and static information/legal pages. Dynamic data and action paths inspected; static presentation was sampled. |
| `app/auth` and `components/auth` | Signup, password/OTP login, forgotten/reset password and routing. |
| `app/dashboard` | Admin, agent, user, government, surveyor, team, cases, chat, documents and verification pages, including nested listings and government services. |
| `app/api/v1` | Inventory contains 113 route files. Authentication, CRUD, scoped reads, workflow mutations, upload, reporting and side effects traced across the route families described below. |
| `components/admin`, `agent`, `dashboard/user`, `government`, `surveyor`, `team`, `cases` | Forms, button handlers, fetch contracts, pagination, state updates and existing feedback paths inspected. Not every presentation line was individually reviewed. |
| `components/ui`, shared components, `hooks` | Shared controls, upload, navigation, authentication shell, notifications, property interaction, search and bookmarks; generic presentation primitives sampled. |
| `lib` | Auth/RBAC, rate limits, DB, validations, workflow/property/dashboard services, notifications/email, Cloudinary, encryption, SEO, WhatsApp and chat events. |
| `src/api`, `src/services`, `src/hooks`, `src/types`, `types` | Parallel client service layer, request paths, response types and reachable versus dormant hooks. |
| `prisma` | Schema, seeds, role normalization and destructive clear script inspected statically; none executed. |
| Root configuration | Package/lock/workspace files, Next/TypeScript/Jest configuration, middleware, Docker/container setup and environment variable usage. Existing audit prose was not treated as proof of correctness. |

The inventory contains **335 TypeScript/TSX/Prisma files** across the main source folders and **40 `page.tsx` files**. Counts are inventory counts, not a claim of 335 exhaustive line-by-line reviews. Dependency directories, `.next`, generated/build output, binary assets and visual styling were excluded. No `use server` action, payment-provider integration, SMS provider or scheduled reminder worker was found in the searched application/service source. Their deployment outside this repository is **Unverified**: inspect the hosting scheduler, connected services and deployment configuration.

**Coverage limitation:** this is a broad route/service and flow audit with targeted UI-handler inspection. It does not fulfill an exhaustive review of every line of every presentational component or static page. Unread presentation branches and browser-only behavior must be included in the phase-0 closure task; no conclusion of “all flows working” follows from this report.

### Roles and authorization sources

`prisma/schema.prisma:587` defines exactly: `USER`, `BUYER`, `SELLER`, `RENTER`, `AGENT`, `SURVEYOR`, `GOVERNMENT`, `ADMIN`, `LEAD_EXECUTIVE`, `TEAM_LEADER`, `VERIFICATION_EXECUTIVE`, `QUALITY_CHECK`, `AREA_MANAGER`, `STATE_HEAD`.

General users own listings, inquiries, favorites, tours, documents and requests. Agents have listings and CRM; surveyors have assignments and payout requests; government users process assigned applications; hierarchy roles participate in case transfer; admins manage operational resources. These responsibilities are evidenced by `lib/roles.ts:9`, `lib/navigation.ts:206`, `lib/services/case-transfer.service.ts:30` and the corresponding API folders. Exact organizational scope for hierarchy roles is unresolved, not assumed.

There is **no `TEAM` enum role**. Legacy strings such as `team` and lower-case role literals are not a second valid role system. Auth context lowercases roles (`lib/auth-context.tsx:47`), while hierarchy navigation expects uppercase (`lib/navigation.ts:206`). `requireRole` normalizes for its own decision but returns the original token payload (`lib/api-auth.ts:45`); downstream lowercase comparisons therefore remain defective.

### Data model

| Domain | Models and important constraints |
|---|---|
| Identity | `User` unique email, enum role, status, password/reset fields and saved-property ID array (`prisma/schema.prisma:10`); one `Profile` per user (`:60`); one `Permission` per user (`:467`); OTP records indexed only by email (`:712`). |
| Listings | `Property` has owner, free-text status/type/purpose, media, safety/trust fields and related operational records (`:78`). Status/type/price indexes exist (`:126`). |
| CRM | `Inquiry` has both `agentId` and `assignedAgentId`, separate `status` and `leadStatus` (`:132`); assignment history (`:476`), follow-ups (`:512`), property notes (`:569`) and separate legacy `AgentLead` (`:431`). |
| Verification | `Document` links optionally to user/property (`:164`); cases, transfers and case logs (`:642`, `:676`, `:695`); survey tasks (`:275` for completion/compensation fields). |
| Requests and money | Government requests (`:209`), service catalogue (`:301`), tours (`:381`), transactions (`:416`), commission records (`:189`), payout requests (`:554`). These are records, not proof of payment-provider settlement. |
| Communications/content | Notifications (`:366`), saved searches (`:722`), contact requests (`:448`), blog (`:324`), testimonials (`:313`), services (`:288`), steps (`:339`), settings (`:533`), administrative tasks (`:348`) and audit/activity logs (`:400`, `:496`). Chat uses its own conversation/message records through `app/api/v1/chat/conversations/route.ts:12`. |

MongoDB relations must be evaluated through Prisma's configured behavior. Do not assume all related records cascade or that none do: cases explicitly declare cascade relations (`prisma/schema.prisma:664`, `:679`, `:698`), while other relations differ.

### Commands actually run

| Check | Result and exact limitation |
|---|---|
| `pnpm exec tsc --noEmit --incremental false` | Exit 0, no diagnostics. Uses installed dependencies and the existing generated Prisma client. Does not establish clean-install/build success or runtime correctness. |
| `pnpm exec next lint` | Exit 1. Warned that `next lint` is deprecated and prompted for ESLint configuration: Strict / Base / Cancel. Configuration was not generated. No completed lint result. |
| `pnpm exec jest --runInBand --no-cache` | Exit 1: **No tests found**. Runner reported 1,608 files checked, zero test matches and 345 ignored matches. No passing tests claimed. |
| Git status | Failed because `git` was not available on PATH. No Git-based clean-tree verification was possible. |
| Install | **Not run.** Installation can write dependency files, generated clients and lock metadata, conflicting with the explicit “only create IMPLEMENTATION_PLAN.md” rule. Clean install remains **Unverified**. |
| Build | **Not run.** `package.json:7` runs `prisma generate && next build`, creating files outside this plan. Build remains **Unverified**. |
| DB/provider/browser checks | **Not run.** No database push, seed, destructive clear, production writes, email delivery, upload or browser E2E execution. No claims about live data correctness. |

After approval of artifact-producing checks, run frozen installation, Prisma generation/validation, noninteractive lint, typecheck, tests and production build in a disposable checkout with a test environment. Capture complete output and exit codes; do not fabricate errors for checks not run.

## 2. Flow inventory

Status is a **static assessment**: Working = traced path has no identified blocking defect; Partial = useful path exists with gaps; Broken = a specific path contradicts its caller or contract; Missing = no implementation found for the named capability. All live execution remains Unverified. Severity is the highest issue in that row, not the status of every individual action.

| ID | Flow | Roles | Status | Severity |
|---|---|---|---|---|
| F01 | Signup, password/OTP login, dashboard routing | Visitor/all | Broken | P1 |
| F02 | Session, logout, reset/change password | All | Partial | P0 |
| F03 | RBAC, permissions, user administration | Admin/staff/all | Broken | P0 |
| F04 | Profile and bank data | Authenticated user/agent/surveyor | Partial | P1 |
| F05 | Property create/edit, media wiring | Owner/agent/admin | Partial | P0 |
| F06 | Moderation, publish, sold/rented, deletion | Owner/admin/workflow staff | Partial | P0 |
| F07 | Search, filters, sort, pagination, detail | Visitor/all | Partial | P0 |
| F08 | Favorites | Authenticated users | Partial | P2 |
| F09 | Saved searches and matching alerts | Authenticated users/admin | Partial; UI entry missing | P1 |
| F10 | Enquiry, lead assignment/status, notes | Buyer/owner/agent/admin | Partial | P0 |
| F11 | Follow-ups and reminders | Agent/admin | Partial; scheduler missing | P0 |
| F12 | Contact, callback, WhatsApp, inert CTAs | Visitor/admin | Broken for contact | P1 |
| F13 | Site visits/tour booking | User/agent/admin/renter | Partial | P0 |
| F14 | Upload, documents, KYC, re-upload | Owner/surveyor/reviewer/admin | Partial | P0 |
| F15 | Case creation, queues, transfer, approval, close | Hierarchy/surveyor/admin | Broken | P0 |
| F16 | Government services/applications | User/government/admin | Partial | P0 |
| F17 | Survey assignments/completion | Surveyor/admin | Partial | P1 |
| F18 | Commissions, payouts, transaction records | Agent/surveyor/admin/user | Partial | P1 |
| F19 | Payment gateway/subscriptions | Unspecified | Missing | P2 / decision |
| F20 | In-app/email notifications and read state | All | Partial | P1 |
| F21 | SMS delivery | Unspecified | Missing | P2 / decision |
| F22 | Chat/support/admin messaging | Authenticated users/admin | Broken | P1 |
| F23 | Dashboards, reports, exports, tasks, audit | Admin/agent/team/user | Partial | P1 |
| F24 | CMS, testimonials, settings | Visitor/admin | Partial | P1 |
| F25 | SEO, metadata, sitemap, canonical, structured data | Visitor/crawler | Partial | P0 |

No complete product flow receives an unqualified Working designation without runtime tests. Existing positive checks, such as owner-scoped alerts and saved-search writes, are retained in the details rather than discarded in a rewrite.

## 3. Flow details and exact repair direction

Each current diagram follows the observable implementation. Each target diagram is a proposed sequence. “Validate” in a target means server-side validation as well as existing client feedback. State transitions and role privileges marked for approval are recommendations, not invented business rules.

### F01 — signup and login

**Current:** the form validates a phone number and stronger password than registration stores/accepts (`app/auth/signup/page.tsx:20`; `app/api/v1/auth/register/route.ts:7`). Registration/login use the supplied email, while OTP/reset normalize it (`app/api/v1/auth/login/route.ts:39`; `app/api/v1/auth/send-otp/route.ts:36`). Login passes an uppercase API role to a routing helper with lower-case ordinary-role keys (`components/auth/LoginForm.tsx:76`; `components/dashboard-shell.tsx:144`). Demo credentials/actions are built into the login form and privileged demo users are seeded (`components/auth/LoginForm.tsx:18`, `:107`; `prisma/seed.ts:95`). Their presence in a live database is Unverified.

```mermaid
flowchart LR
  A[Existing signup or login form] --> B[Different client validations]
  B --> C[Auth API validates credentials or OTP]
  C --> D[User read or create and token response]
  D --> E[Role casing changes in client]
  E --> F[Some users land on fallback route]
```

**Fix:** share schemas for email, phone and password; normalize email before every lookup/write after collision audit; keep permitted registration roles explicit. Use `AppRole` throughout and one role-to-existing-route function. OTP `purpose` is accepted but unused (`send-otp/route.ts:10`, `:36`); give challenges a purpose, expiry, bounded attempts and atomic consume. Verification currently finds then deletes separately (`verify-otp/route.ts:39`, `:59`), permitting concurrent consumption attempts. Preserve the existing form and feedback. Disable privileged demo authentication in production; any visible removal/copy change requires A12.

```mermaid
flowchart LR
  A[Existing form] --> B[Shared client validation]
  B --> C[Rate limit and server schema]
  C --> D[Atomic credential or challenge operation]
  D --> E[Safe user DTO and session]
  E --> F[Canonical role routes to existing dashboard]
```

### F02 — session, logout and recovery

**Current:** tokens expire in one hour (`lib/auth.ts:9`); route auth trusts signed claims without checking current account status (`lib/api-auth.ts:12`). Logout clears the cookie, but a copied token is not revoked (`app/api/v1/auth/logout/route.ts:7`). Password change/reset do not invalidate other tokens (`password-change/route.ts:41`; `reset-password/route.ts:45`). Middleware skips general rate limiting for all auth routes (`middleware.ts:22`); dedicated coverage is incomplete. Missing SMTP falls back to test/JSON transports (`lib/mailer.ts:33`), so a successful recovery response does not prove deliverability.

```mermaid
flowchart LR
  A[Login or recovery request] --> B[Token or reset link]
  B --> C[Signed token accepted until expiry]
  D[Suspend or change password] -.-> C
  E[Logout] --> F[Cookie removed only]
```

**Fix:** verify current active user and session version on protected requests; define single-device/all-device logout behavior in A2. Atomically consume one-time resets with password update and session invalidation. Normalize and independently rate-limit login/send/verify/reset/change by operation and account/IP; derive client IP only from trusted ingress. `lib/rate-limit.ts:47` trusts forwarded headers and its fallback is per process. Require real SMTP in production, preserve generic recovery response semantics, and prevent account enumeration. Add same-origin/CSRF validation for cookie-authenticated mutations after testing existing callers. No cryptographic primitive changes are proposed.

```mermaid
flowchart LR
  A[Existing auth action] --> B[Operation limiter and validation]
  B --> C[Current account and one-time token check]
  C --> D[Atomic password or session update]
  D --> E[Durable recovery email when applicable]
  D --> F[Existing UI handles success or expired session]
```

### F03 — RBAC, permissions and admin users

**Current:** mixed role casing breaks admin updates and lets uppercase agents bypass lowercase scoping in follow-ups (`app/api/v1/follow-ups/route.ts:20`, `:62`, `:105`). Empty custom permission arrays fall back to defaults (`lib/permissions.ts:134`), and route searches found no `requirePermission` callers outside its definition. Users quick actions send PATCH but the endpoint exposes PUT (`components/admin/UsersTab.tsx:124`; `app/api/v1/admin/users/[id]/route.ts:31`). User edit accepts lower-case incomplete roles and passes them to Prisma (`:37`, `:48`). Permissions UI expects an array (`components/admin/PermissionsTab.tsx:35`), while API returns members/allPermissions (`app/api/v1/admin/permissions/route.ts:60`). Team dashboard calls an administrative endpoint (`components/team/TeamDashboardContent.tsx:32`) despite incompatible legacy role policy.

```mermaid
flowchart LR
  A[Admin or staff control] --> B[Role checked in several formats]
  B --> C[Token role or default permissions]
  C --> D[Wrong scope or Prisma enum rejection]
  A --> E[PATCH or response shape mismatch]
```

**Fix:** central typed role normalization at legacy boundaries; require current role plus capability and resource scope. Treat absent custom permissions as defaults and explicit empty permissions as deny-all; permission lookup failure must not grant defaults. Make PUT/PATCH contracts agree without changing controls. Project API permission rows into the existing table; do not invent a new editor. Audit hierarchy privileges against A1. Restrict privilege changes, self-lockout and last-admin removal by approved policy, with audit events and session invalidation.

```mermaid
flowchart LR
  A[Existing control] --> B[Canonical request contract]
  B --> C[Active identity and capability]
  C --> D[Resource scope and schema]
  D --> E[Atomic update and audit]
  E --> F[Matching DTO refreshes existing controls]
```

### F04 — profiles and bank information

**Current:** user/profile update writes user then profile separately (`app/api/v1/user/profile/route.ts:90`, `:111`). An omitted bank field is passed through encryption to a null value (`:109`; `lib/encryption.ts:8`), clearing data on unrelated edits. GET decrypts (`:29`), but PUT returns the stored profile (`:144`). The encryption key falls back to JWT secret or a literal (`lib/encryption.ts:4`).

```mermaid
flowchart LR
  A[Existing profile form] --> B[Partial payload]
  B --> C[User write]
  C --> D[Profile write and absent bank becomes null]
  D --> E[Stored representation returned to client]
```

**Fix:** allowlist patch fields; distinguish omitted, clear and changed values; transactionally update related records; use the same safe DTO on GET/PUT. Require a dedicated configured encryption key and key-version metadata using established library operations; inventory/back up data before rotation. Never include bank fields in public or unrelated staff DTOs. Masking or new bank confirmation UI requires A9.

```mermaid
flowchart LR
  A[Existing form] --> B[Auth and field schema]
  B --> C[Preserve omitted values]
  C --> D[Atomic user and profile write]
  D --> E[Consistent private DTO and existing state refresh]
```

### F05 — property creation/edit and media

**Current:** general validation treats listingType as sale/rent (`lib/validations.ts:25`), while create routes also use separate purpose and physical types. Owner and agent PUT accept status (`app/api/v1/user/properties/[id]/route.ts:51`, `:77`; `app/api/v1/agent/listings/[id]/route.ts:51`), allowing approval bypass. Agent create parses imageUrls but does not persist them (`agent/listings/route.ts:100`, `:113`); admin create omits them too (`admin/properties/route.ts:62`, `:84`). Prisma has a required `imageUrls` list (`prisma/schema.prisma:97`): exact runtime failure/default behavior must be tested with the regenerated client. Features are JSON-encoded on writes but comma-split on detail (`user/properties/route.ts:56`; `app/(public)/properties/[id]/page.tsx:100`).

```mermaid
flowchart LR
  A[Listing form and image upload] --> B[Several payload formats]
  B --> C[Role or owner checks]
  C --> D[Loose values and writable moderation status]
  D --> E[Inconsistent property and media data]
  E --> F[List or detail parses different formats]
```

**Fix:** one property command schema with physical `listingType`, sale/rent `purpose`, finite nonnegative price/area, integer room counts, validated URLs/media ownership and bounded text. Persist gallery consistently, decode legacy features centrally, and exclude moderation/trust/owner fields from owner patches. Editing a published listing must follow the approved re-review rule A3. A failed save must leave the form open with existing error feedback; cancellation must not orphan permanent assets.

```mermaid
flowchart LR
  A[Existing form] --> B[Shared client schema]
  B --> C[Auth ownership and server allowlist]
  C --> D[Validate owned staged media]
  D --> E[Atomic listing write with safe state]
  E --> F[Normalized DTO and list detail refresh]
```

### F06 — approve/reject, publish, sold/rented and delete

**Current:** moderation routes and case/survey synchronization independently write listing state. Admin update does not use a transition whitelist and sends rejection reason in notification without persisting it (`app/api/v1/admin/properties/route.ts:113`, `:152`). Owner deletion removes related collections in separate operations before deleting property (`user/properties/[id]/route.ts:104`); admin deletion repeats partial cleanup (`admin/properties/route.ts:174`); agent deletion directly deletes (`agent/listings/[id]/route.ts:80`). Additional related collections and saved IDs exist (`prisma/schema.prisma:116`, `:155`, `:569`). Exact failure/partial-deletion behavior depends on existing relations/data and is Unverified.

```mermaid
flowchart LR
  A[Moderation sale or delete control] --> B[Independent route logic]
  B --> C[Free-form state or partial cleanup]
  C --> D[Listing and dependent records can disagree]
  D --> E[Some notification or matching paths run]
```

**Fix:** centralized transition service with capability, ownership, expected version and immutable audit. Persist rejection reason and timestamps; distinguish verification completion from market availability. Sold/rented must record completion consistently and follow A3/A7 for commissions. Recommend archival as the normal delete behavior; if hard delete is approved, transactionally cover all relations, saved references and media cleanup through a retryable job. Do not replace Restrict with broad Cascade merely to make deletion succeed.

```mermaid
flowchart LR
  A[Existing control] --> B[Authorized transition and expected version]
  B --> C[Atomic status timestamps audit and outbox]
  C --> D[Post-commit notifications and search matching]
  C --> E[Refresh affected views]
```

### F07 — public search, filters, sorting, pagination and detail

**Current:** public query accepts status that overrides the approved/active default (`app/api/v1/properties/route.ts:22`; `lib/services/property.service.ts:37`). Detail permits pending listings and includes full owner profile (`app/api/v1/properties/[id]/route.ts:11`, `:14`), whose fields include address and bank data (`prisma/schema.prisma:68`, `:75`). Public analytics exposes staff transfer metadata without auth (`properties/[id]/analytics/route.ts:13`, `:43`). Locations ignores visibility (`properties/locations/route.ts:6`). Search fetches only 50 items and applies safety filtering locally; API projection omits safetyRating (`app/(public)/properties/page.tsx:48`, `:63`; `property.service.ts:76`). Rent query interpolates search without encoding (`app/(public)/rent/page.tsx:29`).

```mermaid
flowchart LR
  A[Search or detail link] --> B[Public endpoint and query]
  B --> C[Overridable visibility and broad relation]
  C --> D[First 50 and incomplete fields]
  D --> E[Client fallback safety and partial filters]
```

**Fix:** fixed public visibility predicate on list/detail/locations/analytics; separate private preview authorization. Public DTO explicitly selects permissible owner contact fields, never profile/bank or internal case notes. Filter/sort in DB before pagination, deterministic tie-breaker by ID, bounded page size and count; abort stale requests and encode params. Return real safety values and distinguish unknown values (A4). No new pagination/sort controls without A5; the server contract can be repaired first and existing controls wired. Detail missing/ineligible IDs must return real 404s.

```mermaid
flowchart LR
  A[Existing search controls] --> B[Encoded validated query]
  B --> C[Fixed visibility filters sort and page]
  C --> D[Minimal public DTO and totals]
  D --> E[Latest request updates existing results]
  F[Detail link] --> G[Public lookup or authorized preview]
  G --> H[Safe detail or 404]
```

### F08 — favorites

**Current:** add/remove reads and replaces the entire saved ID array (`app/api/v1/user/saved-properties/route.ts:50`, `:77`), losing concurrent writes. Any existing listing can be saved (`:45`). Bookmark handles success only (`components/property/save-bookmark.tsx:64`, `:78`). Detail mounts separate interaction instances (`app/(public)/properties/[id]/page.tsx:178`, `:340`).

```mermaid
flowchart LR
  A[Bookmark] --> B[Auth and existence check]
  B --> C[Read whole saved array]
  C --> D[Replace array]
  D --> E[One local component updates]
```

**Fix:** atomic set-add/remove or a unique user/property join collection, public eligibility checks, idempotent operations, shared saved-property state and rollback on failure. Preserve deliberate hiding/removal behavior for archived favorites according to A3. Avoid duplicate view activity from separate responsive instances.

```mermaid
flowchart LR
  A[Existing bookmark] --> B[Auth and eligible property]
  B --> C[Atomic idempotent membership update]
  C --> D[Shared favorite state and error recovery]
```

### F09 — saved searches and alerts

**Current:** saved-search routes are owner-scoped, but criteria are opaque strings (`app/api/v1/saved-searches/route.ts:29`; `prisma/schema.prisma:727`). Matcher parses a subset; lastNotifiedAt alone does not identify property/search deliveries (`lib/services/saved-search-matcher.ts:1`; `prisma/schema.prisma:729`). Calls are present on admin property create/update (`admin/properties/route.ts:93`, `:144`), not every publication path. No consuming frontend flow was found by saved-search call-site search.

```mermaid
flowchart LR
  A[API client saves criteria] --> B[Owner scoped stored string]
  C[Some admin listing writes] --> D[Matcher]
  D --> E[Notification without match-level uniqueness]
```

**Fix:** validate/version criteria with the search schema, match every eligible publication event after commit, and persist unique search/property/event deliveries. Retry through outbox, honor alertEnabled at delivery time and suppress removed/unpublished matches. Preserve API ownership checks. Existing UI cannot expose a new saved-search manager without A5.

```mermaid
flowchart LR
  A[Authorized saved-search request] --> B[Versioned validated criteria]
  B --> C[Owner-scoped storage]
  D[Committed publication event] --> E[Match eligible saved searches]
  E --> F[Unique delivery record and retryable notification]
```

### F10 — enquiries, lead assignments, statuses and notes

**Current:** inquiry validates property existence, not publication, then stores ownerId as agentId (`app/api/v1/user/inquiries/route.ts:111`, `:120`). Assignment writes old assignment, new assignment and inquiry separately (`admin/leads/assign/route.ts:84`, `:135`, `:146`). Agent inquiry and lead lists use different fields/collections. Agent notes/follow-up routes check inquiry existence but not assignment (`admin/leads/[id]/notes/route.ts:10`, `:20`; `admin/leads/[id]/follow-ups/route.ts:20`). User inquiry update has casing failures and an unused fetched ownership object (`user/inquiries/[id]/route.ts:16`, `:24`). Agent lead list reads status but does not apply it (`agent/leads/route.ts:17`, `:20`).

```mermaid
flowchart LR
  A[Property enquiry] --> B[Existence check and inquiry create]
  B --> C[Owner assigned to agentId]
  C --> D[Separate assignment history and assignedAgentId]
  D --> E[Different queues and insufficient note scope]
```

**Fix:** approve one authoritative assignment model (A6); keep customer message separate from internal CRM notes. Require published property at intake; idempotency key per submit. Atomically reassign, expire previous access and write history/outbox. Check active assignment on every read/edit/note/follow-up route. Apply status filters and one status vocabulary; consistent projections protect customer details across inquiry, activity and exports (`user/activity/route.ts:133` currently falls back to email despite inquiry masking at `user/inquiries/route.ts:47`).

```mermaid
flowchart LR
  A[Existing enquiry form] --> B[Validation auth eligibility idempotency]
  B --> C[Inquiry and assignment policy]
  C --> D[Atomic history and notification event]
  D --> E[Scoped owner agent admin queues]
  E --> F[Authorized transition or internal note]
```

### F11 — follow-up scheduling and reminders

**Current:** lowercase agent checks fail to scope uppercase agent tokens (`app/api/v1/follow-ups/route.ts:20`, `:62`, `:105`). A reminder helper exists (`lib/notifications.ts:75`), but no caller/scheduler was found. Date/status writes and inquiry follow-up state are separate concerns.

```mermaid
flowchart LR
  A[Follow-up action] --> B[Case-sensitive role branch]
  B --> C[Potential cross-agent read or mutation]
  C --> D[Stored schedule]
  D -.-> E[No found reminder worker]
```

**Fix:** scope by authorized inquiry assignment and assignee; validate future/date/timezone and transition rules. Atomic completion updates scheduled/current pointers as required. A worker claims due reminders with leases and unique delivery keys, records retries and handles cancellation. Decide recipient, lead time, timezone and missed policy in A6/A8. Preserve existing follow-up modal and status controls.

```mermaid
flowchart LR
  A[Existing modal] --> B[Scope validation and state guard]
  B --> C[Atomic schedule or completion]
  C --> D[Due-event worker and delivery dedupe]
  D --> E[Assigned recipient notification]
```

### F12 — contact, callback, WhatsApp and dead CTAs

**Current:** contact submit only changes local submitted state (`app/(public)/contact/page.tsx:83`); phone is optional in the form (`:94`) but required in API (`app/api/v1/contact/route.ts:18`); subject has no model field (`contact/page.tsx:98`; `prisma/schema.prisma:448`). Header callback does call the API (`components/site-header.tsx:43`). WhatsApp uses a hardcoded fallback and current browser page rather than the property canonical (`lib/whatsapp.ts:6`, `:27`). Land-verification buttons and career Apply controls have no action (`app/(public)/services/land-verification/page.tsx:42`; `app/(public)/careers/page.tsx:37`).

```mermaid
flowchart LR
  A[Contact form] --> B[Local success only]
  C[Header callback] --> D[Contact API and DB]
  E[WhatsApp button] --> F[Fallback number and current URL]
  G[Some service or career CTA] --> H[No handler]
```

**Fix:** bind existing form fields, post after client/server validation, persist subject and phone according to A10, show success only on confirmed save and prevent duplicate submits. Use configured contact destination and canonical property URL while preserving message copy. Connect inert controls only after the destination is decided; do not invent an application upload flow. Keep callback behavior and test admin contacts resolution.

```mermaid
flowchart LR
  A[Existing contact or callback form] --> B[Shared validated request]
  B --> C[Abuse limit and idempotent contact write]
  C --> D[Admin queue and configured notification]
  C --> E[Existing success state]
  F[Existing WhatsApp CTA] --> G[Configured destination and canonical URL]
```

### F13 — site visits and tours

**Current:** booking accepts nonempty date/time strings and writes before property lookup (`app/api/v1/tours/route.ts:22`, `:39`, `:51`). RENTER is excluded in route roles (`:17`). PATCH validates a lowercased status but tests raw status for forbidden customer transitions (`tours/[id]/route.ts:66`, `:73`, `:82`), allowing casing to change authorization behavior. Form submit paths lack reliable request-failure recovery (`components/property-interaction.tsx:126`, `:150`).

```mermaid
flowchart LR
  A[Existing tour form] --> B[String-only date validation]
  B --> C[Booking write then property lookup]
  C --> D[Notification and list]
  E[Status request] --> F[Normalized validation but raw authorization]
```

**Fix:** normalize before authorization; customer may only perform approved customer transitions. Validate property visibility, date/timezone and availability before write; use idempotency and slot policy A6. Define confirmed/completed/cancelled transitions and renter eligibility. Persist schedule instant and timezone without changing existing date/time controls; wrap client submissions in catch/finally and refresh existing cards only on success.

```mermaid
flowchart LR
  A[Existing booking or action] --> B[Auth normalized transition and schedule validation]
  B --> C[Eligibility and capacity check]
  C --> D[Atomic booking event and idempotency]
  D --> E[Recipient notification and reliable UI state]
```

### F14 — upload, documents, KYC and re-upload

**Current:** general upload has a 10 MB limit and MIME allowlist, but trusts declared MIME, buffers the file and returns a reusable Cloudinary URL (`app/api/v1/upload/route.ts:6`, `:40`, `:48`, `:58`). Document/verification creation accepts a property ID without an ownership/assignment check (`documents/route.ts:53`; `verification/route.ts:176`). Admin survey upload has a separate upload path (`admin/surveys/route.ts:28`). Verification re-upload creates a new document without identifying the rejected predecessor (`app/dashboard/verification/page.tsx:342`, `:359`). Surveyor document creation intentionally needs assignment-based access, not simply owner-only access (`components/surveyor/SurveyorDashboardContent.tsx:116`).

```mermaid
flowchart LR
  A[Upload or document URL form] --> B[Auth and partial file checks]
  B --> C[Cloud asset or arbitrary URL]
  C --> D[Document linked by supplied property ID]
  D --> E[Review and trust score]
```

**Fix:** authorize owner or assigned worker before attachment; server-check resource existence, file signature/size, allowed resource category, HTTPS URL origin and owned upload reference. Isolate private KYC assets from public property media; signed authorized downloads are recommended (A9). Record storage publicId/type/owner and cleanup lifecycle. Supersede rejected revisions explicitly and score accepted categories once. Require reviewer capability, verifiedBy/verifiedAt and rejection reasons; no verification via upload alone. Add quotas and retry-safe orphan cleanup. Cloudinary account delivery/privacy configuration is Unverified and must be inspected using test assets.

```mermaid
flowchart LR
  A[Existing upload or URL input] --> B[Scope and file or URL validation]
  B --> C[Owned staged asset]
  C --> D[Atomic document or revision record]
  D --> E[Authorized reviewer transition and audit]
  E --> F[Recompute trust and notify after commit]
```

### F15 — case lifecycle

**Current:** case detail/timeline requires authentication but not case scope (`app/api/v1/cases/[id]/route.ts:7`; `cases/[id]/timeline/route.ts:7`). New cases start at LEAD_EXECUTIVE without an assignee (`cases/create/route.ts:18`; `lib/services/property-workflow.service.ts:108`); list is scoped to creator/assignee (`case-transfer.service.ts:588`), stranding intake. Verification submission loads property by ID without ownership (`property-workflow.service.ts:89`; `properties/[id]/verify/route.ts:10`). CASE_TYPE_FLOWS is defined but not used for transfer enforcement (`case-transfer.service.ts:30`, `:154`). Publish lacks the complete required stage guard (`:450`).

Transactions call property synchronization through global DB rather than the transaction client (`case-transfer.service.ts:206`, `:435`, `:479`; `property-workflow.service.ts:129`, `:153`). Notifications are initiated inside the transaction (`case-transfer.service.ts:210`). Closing maps the property back to pending (`property-workflow.service.ts:143`); exact runtime transaction conflict behavior is Unverified. User-picker queries include invalid enum variants (`cases/users/route.ts:10`). Case navigation tabs and actual page filter diverge (`lib/navigation.ts:218`; `app/dashboard/cases/page.tsx:52`).

```mermaid
flowchart LR
  A[Create or submit property] --> B[Unassigned intake case]
  B --> C[Creator or assignee queue]
  C --> D[General role transfer matrix]
  D --> E[Transaction with global DB synchronization]
  E --> F[Notification may precede commit]
  E --> G[Close can reset publication]
```

**Fix:** resource-level read/write policy for creator, current assignee, permitted history participants and oversight; A1 decides exact scopes. Atomic queue claim/assignment, one active verification case per property/type, per-type transition matrix, version check and active-target validation. Pass `Prisma.TransactionClient` through every workflow helper; derive property state from the updated case within the transaction. Outbox only after durable commit. Separate case closure from listing withdrawal (A3). Existing tabs must execute their advertised filters without visual changes. Surveyors need authorized access to the existing case page if the approved workflow requires them there.

```mermaid
flowchart LR
  A[Authorized create or claim] --> B[Unique active case and assignee]
  B --> C[Type-specific state and capability guard]
  C --> D[Versioned transaction using one client]
  D --> E[Case property history and outbox commit]
  E --> F[Queue refresh and deduplicated notifications]
```

### F16 — government catalogue and applications

**Current:** public service CTA uses an invalid user dashboard tab (`app/(public)/services/[slug]/page.tsx:116`; `components/dashboard/user/UserDashboardContent.tsx:59`). Dedicated catalogue page already exists. Request creation can fall back to general service (`app/api/v1/govt-services/applications/route.ts:62`). Admin assignment lacks active-role validation (`admin/govt-requests/route.ts:36`). Assigned government update returns `user: true`, exposing stored password/reset fields (`government/requests/route.ts:49`; `prisma/schema.prisma:13`, `:21`). User timeline expects processing while government uses in_progress (`components/user-govt-requests.tsx:19`; `GovernmentDashboardContent.tsx:111`).

```mermaid
flowchart LR
  A[Service CTA] --> B[Invalid tab or dedicated catalogue]
  B --> C[Application with service text]
  C --> D[Admin assignment]
  D --> E[Government update and full user response]
  E --> F[Different status interpretation]
```

**Fix:** immediately use minimal user projection in every response. Route existing CTA to the existing catalogue query handler (`components/user-govt-requests.tsx:115`). Validate service ID and active government assignee; snapshot chosen service title/fee with the application if A7 approves. Scope property/document association. One transition vocabulary and mapping to existing timeline states; separate internal notes from applicant instructions where required by A6/A9. Consolidate duplicate route implementations behind one service.

```mermaid
flowchart LR
  A[Existing service CTA] --> B[Existing catalogue and selected service]
  B --> C[Validated owned application]
  C --> D[Authorized assignment]
  D --> E[Scoped status transition and safe DTO]
  E --> F[Applicant and official views agree]
```

### F17 — survey assignments

**Current:** admin routes compare lowercase roles and use broad body updates (`app/api/v1/admin/surveys/route.ts:11`, `:97`). Surveyor update can set its own rating and retains completedAt on reopening (`surveyor/tasks/[id]/route.ts:55`, `:56`); it independently updates property status (`:66`). Client task updates ignore response success and reload (`components/surveyor/SurveyorDashboardContent.tsx:84`); load has no finally (`:71`).

```mermaid
flowchart LR
  A[Assign or update task] --> B[Separate admin and surveyor checks]
  B --> C[Task write including rating]
  C --> D[Independent property state write]
  D --> E[UI reload regardless of update outcome]
```

**Fix:** active SURVEYOR assignment, scoped task access, strict command schema and reviewer-only rating/compensation. Enforce assigned→in_progress→completed/cancelled policy and reopening rules from A6. A completed survey should emit a workflow event, not bypass case review. Atomically update task timestamps and related case; reliable client error/finally handling. Validate report attachment before required completion.

```mermaid
flowchart LR
  A[Existing task control] --> B[Assignment and transition schema]
  B --> C[Atomic task and workflow event]
  C --> D[Post-commit notice]
  C --> E[Confirmed response refreshes existing task state]
```

### F18/F19 — commissions, payouts, transactions and payments

**Current:** authenticated users can create transaction records with parseFloat values and arbitrary type/method (`app/api/v1/transactions/route.ts:28`, `:43`); legitimate uppercase admins cannot update because of lowercase comparisons (`transactions/[id]/route.ts:48`). Surveyors request arbitrary positive amounts without an earned/reserved balance (`surveyor/payout/route.ts:45`). Admin payout transitions lack ledger enforcement (`admin/payouts/route.ts:57`). Monetary amounts use Float (`prisma/schema.prisma:196`, `:420`, `:558`). Agent monthly revenue is total earned multiplied by a constant (`agent/dashboard/route.ts:38`). No payment-provider settlement or subscription implementation was found; these records must not be represented as a gateway integration.

```mermaid
flowchart LR
  A[User or surveyor request] --> B[Loose amount and text values]
  B --> C[Transaction or payout record]
  C --> D[Manual admin status]
  D --> E[Dashboard totals and notifications]
```

**Fix:** A7 first determines manual accounting versus real payments, authority, currency, refundable states and commission rules. For manual records, validate finite bounded amounts in minor units, use authorized transitions and immutable history, reserve earned balance atomically, and prevent duplicate payout/commission posting. Never equate a client-created record with payment confirmation. If a gateway is approved later, create server-priced orders, verify provider callbacks through established SDKs, dedupe provider event IDs and reconcile settlement. New checkout/subscription UI requires separate approval.

```mermaid
flowchart LR
  A[Existing money action] --> B[Approved accounting policy and server values]
  B --> C[Atomic ledger reservation or transition]
  C --> D[Immutable accounting event]
  D --> E[Consistent totals and notifications]
  F[Optional approved provider event] --> G[Verified idempotent settlement]
  G --> C
```

### F20/F21 — in-app, email and SMS

**Current:** broadcast creates `read` instead of schema `isRead` (`app/api/v1/admin/notifications/route.ts:37`; `prisma/schema.prisma:373`). `notifyUser` catches persistence/delivery errors without a durable retry record (`lib/notifications/dispatch.ts:51`, `:71`). Event templates interpolate payload values into HTML (`lib/notifications/events.ts:98`). Staff case links point to admin tabs (`:158`), and other event links use invalid user tabs (`:283`, `:368`). Bell routes non-admins to user dashboard (`components/notifications-dropdown.tsx:230`). Alerts update is user-scoped (`app/api/v1/user-alerts/route.ts:46`), a correct check to retain. No SMS implementation was found.

```mermaid
flowchart LR
  A[Business action] --> B[Best-effort dispatcher]
  B --> C[Notification insert or caught error]
  B --> D[SMTP or fallback transport]
  C --> E[Role-incompatible destination]
```

**Fix:** persist outbox in business transaction, then deliver idempotently with retry/backoff/dead-letter visibility using existing admin surfaces if possible. Correct isRead, escape HTML data without changing templates, centralize event/recipient/role destination mapping, and maintain user-scoped read/unread operations. Require configured production SMTP. Agree on notification recipients, consent, reminder timing and SMS provider/scope under A8. A notification is delivered only when the selected channel confirms the appropriate delivery stage; do not call a queue insert a delivered email.

```mermaid
flowchart LR
  A[Committed business event] --> B[Outbox worker]
  B --> C[Unique in-app notification]
  B --> D[Configured email with escaped data]
  C --> E[Authorized existing destination and scoped read state]
  D --> F[Delivery record retry or terminal failure]
```

### F22 — chat and support messaging

**Current:** chat reads `localStorage.user` (`app/dashboard/chat/page.tsx:18`) while auth login stores token/state (`lib/auth-context.tsx:65`), breaking current-user identity. Message GET returns ascending first 50 (`chat/conversations/[id]/messages/route.ts:37`), while UI polls/replaces without older-page handling (`chat/page.tsx:65`). Support initiation supplies lowercase admin to an enum query (`UserDashboardContent.tsx:279`; `chat/initiate/route.ts:32`). Admin “Message User” only displays a mock success toast (`components/admin/UsersTab.tsx:143`). SSE uses process-local EventEmitter (`lib/chat/events.ts:5`), so multi-instance delivery is Unverified. ReadBy is not updated by a found read endpoint.

```mermaid
flowchart LR
  A[Support or conversation click] --> B[Role query or localStorage identity]
  B --> C[Conversation and first 50 messages]
  C --> D[Polling replaces state]
  E[Admin message action] --> F[Mock toast]
```

**Fix:** consume auth context, canonical role selection and member authorization; unique direct-conversation identity prevents duplicate creation. Fetch newest page with stable cursor and merge/dedupe messages; ignore stale-conversation responses. Send idempotency, try/finally and scoped read watermark. Choose polling or distributed event transport based on actual hosting; do not assume in-memory SSE scales. Wire existing admin message modal to initiate/send; changing its mock-copy text requires A12.

```mermaid
flowchart LR
  A[Existing chat action] --> B[Current identity and member scope]
  B --> C[Idempotent conversation or send]
  C --> D[Newest message cursor and read state]
  D --> E[Ordered merge into active conversation]
```

### F23 — dashboards, reports, export, tasks and audit

**Current:** live agent service returns an envelope where the hook expects the inner object (`src/services/agentService.ts:69`; `src/hooks/useAgent.ts:179`). Agent monthly revenue is synthetic (`agent/dashboard/route.ts:38`). Report date filter applies gte but not computed end (`admin/dashboard/overview/route.ts:23`, `:52`); grouping by day number merges months (`:112`); closedWon differs from stored lead vocabulary (`:186`; `prisma/schema.prisma:146`). Export reads unbounded data and only quotes CSV values (`admin/export/route.ts:195`); property UI exports current page (`components/admin/PropertiesTab.tsx:224`). Formula-leading cells require defensive treatment. Dashboard includes full owner unnecessarily (`admin/dashboard/route.ts:48`). Sidebar writes expect `data.property` while routes return entity data (`PropertiesTab.tsx:153`, `:187`, `:215`). Obsolete dashboard task route mutates SurveyTask (`admin/dashboard/tasks/[id]/route.ts:11`), while live TasksTab calls correct admin/tasks (`components/admin/TasksTab.tsx:20`).

```mermaid
flowchart LR
  A[Dashboard filter or export] --> B[Mixed envelopes and metric definitions]
  B --> C[Unbounded or partial date queries]
  C --> D[Inconsistent totals or current-page CSV]
  E[Sidebar save] --> F[Wrong response member leaves stale detail]
```

**Fix:** typed DTO adapters; authoritative KPI definitions from A11; inclusive/exclusive timezone boundaries, complete date keys, DB aggregation with bounded result sets and targeted indexes. Export the approved scope using cursor/streaming and formula-safe CSV, retaining authorization and field projections. Correct sidebar DTO merging and invalidate all affected queries. Retain correct live task route; remove/deprecate dormant wrong routes after caller inventory. Audit all privileged changes with actor, target, before/after, request ID and redaction.

```mermaid
flowchart LR
  A[Existing report task or export control] --> B[Auth typed filters and metric contract]
  B --> C[Scoped indexed aggregate or cursor query]
  C --> D[Safe stable DTO or streamed CSV]
  D --> E[Existing widgets and detail state refresh]
```

### F24 — content, reviews and settings

**Current:** admin CMS update handlers spread bodies into model writes (`admin/blog/route.ts:53`; `admin/testimonials/route.ts:41`; `admin/how-it-works/route.ts:41`). Public review route does not enforce the sign-in expectation of UI and rating range is not consistently checked; UI login link is `/login` (`app/(public)/review/page.tsx:93`; `app/api/v1/testimonials/route.ts:1`). Settings schema has no singleton key (`prisma/schema.prisma:533`); raw read/insert paths can create multiple settings documents, and numeric fallbacks prevent zero (`app/api/v1/admin/settings/route.ts:1`). Default home statistics are not live totals (`app/(public)/page.tsx:78`; `prisma/schema.prisma:545`). Blog content rendering already sanitizes HTML (`app/(public)/blog/[slug]/page.tsx:165`): retain it.

```mermaid
flowchart LR
  A[Existing CMS review or settings form] --> B[Thin validation or broad update]
  B --> C[Content record or first settings record]
  C --> D[Public page with fallback values]
```

**Fix:** per-command allowlists, URL/type/length/rating validation, deterministic slug collision errors and consistent authentication for reviews after A11. Preserve moderation approval and sanitize rich content. Add singleton settings identity after deduplication, explicit zero handling and public setting projection; invalidate affected public reads. Decide editorial statistics versus derived totals and blog publication policy before changing semantics. Correct existing login link destination only.

```mermaid
flowchart LR
  A[Existing form] --> B[Approved auth policy and strict schema]
  B --> C[Authorized deterministic content write]
  C --> D[Invalidate public data]
  D --> E[Existing page with safe current values]
```

### F25 — SEO and structured data

**Current:** property detail renders a missing-property page instead of calling notFound (`app/(public)/properties/[id]/page.tsx:110`); metadata lacks a property canonical (`:57`). Structured data uses raw JSON.stringify inside script tags (`:139`; `app/(public)/blog/[slug]/page.tsx:81`), permitting a script-closing sequence from stored text to escape the JSON-LD context. This is a code-confirmed unsafe serialization pattern; exploit execution was not attempted. Sitemap includes `/services` without a matching index page and caps listings/posts (`app/sitemap.ts:14`). Dynamic services use fuzzy matching (`app/(public)/services/[slug]/page.tsx:55`).

```mermaid
flowchart LR
  A[Crawler or visitor] --> B[Metadata and page query]
  B --> C[Fallback content or raw structured data]
  D[Sitemap] --> E[Static nonexistent route and capped dynamic entries]
```

**Fix:** safe JSON-LD serializer escaping HTML-significant characters, shared public visibility lookup for metadata/content, real notFound on invalid/ineligible resources, configured-origin canonical URLs and matching OG values. Exact slug lookup; paginate sitemap generation and include only actual public routes. Keep dashboard/auth URLs out of indexing according to deployment policy without treating robots as access control. Test cache invalidation after publish/edit/withdrawal; deployed cache behavior is Unverified. No page copy or visible SEO content change.

```mermaid
flowchart LR
  A[Public request] --> B[Shared eligible-resource lookup]
  B --> C[Canonical metadata and safely serialized JSON-LD]
  B --> D[Real 404 when absent]
  E[Sitemap generator] --> F[All eligible canonical URLs in bounded pages]
```

## 4. Issue register

Effort is a planning estimate for implementation plus targeted verification, not a promise: S = up to 1 engineer-day, M = 2–3 days, L = 4–6 days, XL = needs decomposition after product decisions. Shared work overlaps; do not add rows mechanically. P0 = security/data-loss risk; P1 = broken flow; P2 = incorrect behavior; P3 = cleanup. Citations in section 3 provide additional call-chain evidence.

| ID | Severity | Title / root cause | Primary evidence and files | Effort |
|---|---|---|---|---|
| I01 | P0 | Token claims outlive account status/privileges | `lib/api-auth.ts:12`; `auth/password-change/route.ts:41` under `app/api/v1` | L |
| I02 | P0 | Role casing bypasses follow-up scope | `app/api/v1/follow-ups/route.ts:20`, `:105` | M |
| I03 | P0 | Permissions unenforced and empty grant defaults | `lib/permissions.ts:134`; `lib/api-auth.ts:90` | L |
| I04 | P0 | Public listing visibility override and private profile exposure | `lib/services/property.service.ts:37`; `app/api/v1/properties/[id]/route.ts:14` | M |
| I05 | P0 | Owner may set moderation status | `app/api/v1/user/properties/[id]/route.ts:77`; `app/api/v1/agent/listings/[id]/route.ts:51` | M |
| I06 | P0 | Case reads/verification commands lack resource scope | `app/api/v1/cases/[id]/route.ts:7`; `lib/services/property-workflow.service.ts:89` | L |
| I07 | P0 | Document association lacks ownership/assignment | `app/api/v1/documents/route.ts:53`; `app/api/v1/verification/route.ts:176` | M |
| I08 | P0 | Government response contains full user record | `app/api/v1/government/requests/route.ts:49` | S |
| I09 | P0 | Cross-agent lead notes/follow-ups | `app/api/v1/admin/leads/[id]/notes/route.ts:20`; sibling `follow-ups/route.ts:20` | M |
| I10 | P0 | Raw tour status bypasses transition authorization | `app/api/v1/tours/[id]/route.ts:66`, `:73` | S |
| I11 | P0 | Unsafe JSON-LD script serialization | `app/(public)/properties/[id]/page.tsx:139`; `app/(public)/blog/[slug]/page.tsx:81` | S |
| I12 | P0 | Non-atomic destructive cleanup risks partial deletion | `app/api/v1/user/properties/[id]/route.ts:104`; `app/api/v1/admin/properties/route.ts:174` | L |
| I13 | P0 | Public internal workflow analytics disclosure | `app/api/v1/properties/[id]/analytics/route.ts:13`, `:43` | S |
| I14 | P1 | Role routing, admin enum and HTTP method mismatch | `components/dashboard-shell.tsx:144`; `components/admin/UsersTab.tsx:124`; `app/api/v1/admin/users/[id]/route.ts:37` | L |
| I15 | P1 | OTP/recovery race and incomplete rate-limit isolation | `app/api/v1/auth/verify-otp/route.ts:39`; `lib/rate-limit.ts:47`; `middleware.ts:22` | L |
| I16 | P1 | Registration loses phone / inconsistent email and password contracts | `app/api/v1/auth/register/route.ts:7`; `app/auth/signup/page.tsx:20` | M |
| I17 | P1 | Partial profile edit clears bank data and returns different representation | `app/api/v1/user/profile/route.ts:109`, `:144` | M |
| I18 | P1 | Missing media persistence and incompatible listing types/features | `app/api/v1/agent/listings/route.ts:100`, `:113`; `lib/validations.ts:25` | M |
| I19 | P1 | Case transaction uses independent DB and notification side effects | `lib/services/case-transfer.service.ts:206`, `:210`; `lib/services/property-workflow.service.ts:129` | L |
| I20 | P1 | Case intake stranded, workflow incomplete, close resets publication | `app/api/v1/cases/create/route.ts:18`; `lib/services/case-transfer.service.ts:588`; `lib/services/property-workflow.service.ts:143` | XL |
| I21 | P1 | Lead assignment split across divergent fields and non-atomic history | `app/api/v1/admin/leads/assign/route.ts:84`, `:146`; `prisma/schema.prisma:139` | L |
| I22 | P1 | Contact false success and inert service/careers actions | `app/(public)/contact/page.tsx:83`; `app/(public)/careers/page.tsx:37` | M + decision |
| I23 | P1 | Broadcast uses wrong field, delivery is best-effort, links invalid | `app/api/v1/admin/notifications/route.ts:37`; `lib/notifications/dispatch.ts:51`; `lib/notifications/events.ts:158` | L |
| I24 | P1 | Recovery email can silently use test transport | `lib/mailer.ts:33`; `app/api/v1/auth/forgot-password/route.ts:61` | M |
| I25 | P1 | Government CTA/status/assignment contracts diverge | `app/(public)/services/[slug]/page.tsx:116`; `components/user-govt-requests.tsx:19` | M |
| I26 | P1 | Survey transitions and client errors not authoritative | `app/api/v1/surveyor/tasks/[id]/route.ts:55`; `components/surveyor/SurveyorDashboardContent.tsx:84` | M |
| I27 | P1 | Payout/transaction records lack approved accounting invariants | `app/api/v1/surveyor/payout/route.ts:45`; `app/api/v1/transactions/route.ts:43` | XL |
| I28 | P1 | Chat identity/history/support and mock admin send broken | `app/dashboard/chat/page.tsx:18`, `:65`; `components/admin/UsersTab.tsx:143` | L |
| I29 | P1 | Live agent envelope mismatch and stale admin sidebars | `src/services/agentService.ts:69`; `src/hooks/useAgent.ts:179`; `components/admin/PropertiesTab.tsx:153` | M |
| I30 | P1 | Saved-search path incomplete and no scheduled reminders | `app/api/v1/admin/properties/route.ts:93`; `lib/notifications.ts:75`; `prisma/schema.prisma:729` | L + decision |
| I31 | P2 | Public filtering/pagination incomplete and fabricated safety | `app/(public)/properties/page.tsx:48`, `:63`; `prisma/schema.prisma:109` | L + decision |
| I32 | P2 | Favorite lost updates and fragmented state | `app/api/v1/user/saved-properties/route.ts:50`; `components/property/save-bookmark.tsx:64` | M |
| I33 | P2 | Tour dates, duplicates and renter access inconsistent | `app/api/v1/tours/route.ts:17`, `:22`, `:39` | M + decision |
| I34 | P2 | Reports date bounds, grouping and financial definitions wrong | `app/api/v1/admin/dashboard/overview/route.ts:52`, `:112`; `app/api/v1/agent/dashboard/route.ts:38` | L |
| I35 | P2 | Export scope/escaping/bounds inconsistent | `app/api/v1/admin/export/route.ts:195`; `components/admin/PropertiesTab.tsx:224` | M |
| I36 | P2 | CMS validation, review policy and settings singleton weak | `app/api/v1/admin/blog/route.ts:53`; `prisma/schema.prisma:533`; `app/(public)/review/page.tsx:93` | L |
| I37 | P2 | Soft 404s, invalid/capped sitemap and missing canonicals | `app/(public)/properties/[id]/page.tsx:57`, `:110`; `app/sitemap.ts:14` | M |
| I38 | P2 | Upload privacy, attachment lifecycle and revision provenance incomplete | `app/api/v1/upload/route.ts:40`, `:58`; `app/dashboard/verification/page.tsx:359` | L |
| I39 | P2 | Unbounded reads and missing query-specific indexes | `app/api/v1/admin/dashboard/route.ts:42`; `app/api/v1/transactions/route.ts:12`; `prisma/schema.prisma:377` | L after measurements |
| I40 | P3 | Dormant client services and stale task route drift | `src/api/axiosInstance.ts:3`; `src/api/apiConfig.ts:244`; `app/api/v1/admin/dashboard/tasks/[id]/route.ts:11` | M |
| I41 | P1 | No runnable lint baseline / tests discovered; clean build unverified | `package.json:7`, `:9`, `:11`; command results in section 1 | L |
| I42 | P1 | Container install contract disagrees with lockfile | `Dockerfile:8`, `:10` uses package-lock/npm ci; repository inventory has pnpm-lock.yaml; `pnpm-workspace.yaml:1` has placeholder allowBuilds values | M |
| I43 | P2 | Demo/seed deployment safety and canonical contact config unresolved | `components/auth/LoginForm.tsx:18`; `prisma/seed.ts:95`; `lib/whatsapp.ts:6` | M + decision |

I15 and I38 may warrant P0 in the actual deployment depending on publicly reachable account/asset behavior. Those runtime conditions are Unverified; do not lower the priority of the code fixes while investigating.

## 5. Database changes, data repair and rollback

### Proposed Prisma changes

Use **`prisma db push` for MongoDB**, never Prisma Migrate. These are focused proposed diffs, not a complete replacement schema. Retain existing relations/indexes unless a measured query or approved retention policy justifies a change. Validate the combined schema and generated client in an isolated replica-set test database before deployment. New required fields are staged as nullable or defaulted and explicitly backfilled; defaults alone do not repair existing documents.

**D1 — immediate correctness foundations:**

```diff
 model User {
+  sessionVersion Int @default(0)
 }
 model Property {
-  imageUrls String[]
+  imageUrls String[] @default([])
+  version Int @default(0)
+  archivedAt DateTime?
-  safetyRating Float? @default(8.8)
-  legalSafety Float? @default(9.2)
-  neighborhoodSafety Float? @default(8.5)
-  investmentSafety Float? @default(8.9)
+  safetyRating Float?
+  legalSafety Float?
+  neighborhoodSafety Float?
+  investmentSafety Float?
+  @@index([status, createdAt(sort: Desc), id])
+  @@index([ownerId, createdAt(sort: Desc)])
 }
 model Inquiry {
+  version Int @default(0)
+  customerMessage String?
+  @@index([assignedAgentId, leadStatus, createdAt(sort: Desc)])
 }
 model Case {
+  version Int @default(0)
+  @@index([currentAssignee, status, updatedAt(sort: Desc)])
+  @@index([currentRole, status, createdAt(sort: Desc)])
 }
 model Notification {
+  @@index([userId, isRead, createdAt(sort: Desc)])
 }
 model FollowUp {
+  @@index([assignedToId, status, scheduledAt])
 }
 model Profile {
+  bankKeyVersion Int?
 }
```

Safety-default removal and archival semantics require A3/A4. Never erase legitimate ratings merely because they equal the old defaults; provenance must distinguish computed, seeded and unknown values. Add index candidates only after checking cardinality and `explain` in staging; existing location/price and status/type/price indexes may already serve some queries (`prisma/schema.prisma:126`).

**D2 — atomic coordination and durable events:**

```prisma
model IdempotencyRecord {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  actorId     String   @db.ObjectId
  operation   String
  key         String
  requestHash String
  resourceId  String?  @db.ObjectId
  createdAt   DateTime @default(now())
  expiresAt   DateTime
  @@unique([actorId, operation, key])
  @@index([expiresAt])
}

model OutboxEvent {
  id            String    @id @default(auto()) @map("_id") @db.ObjectId
  eventKey      String    @unique
  type          String
  aggregateId   String
  payload       Json
  status        String    @default("pending")
  attempts      Int       @default(0)
  availableAt   DateTime  @default(now())
  leaseUntil    DateTime?
  completedAt   DateTime?
  createdAt     DateTime  @default(now())
  @@index([status, availableAt])
}

model ActiveCaseKey {
  id         String   @id @default(auto()) @map("_id") @db.ObjectId
  propertyId String   @db.ObjectId
  caseType   CaseType
  caseId     String   @unique @db.ObjectId
  @@unique([propertyId, caseType])
}

model SavedSearchDelivery {
  id            String   @id @default(auto()) @map("_id") @db.ObjectId
  savedSearchId String   @db.ObjectId
  propertyId   String   @db.ObjectId
  eventKey     String
  createdAt    DateTime @default(now())
  @@unique([savedSearchId, propertyId, eventKey])
}
```

These coordination IDs deliberately have no implied cascade; services must enforce referential validity and retention. ActiveCaseKey is acquired/released in the same transaction as case state changes; it enforces only property-linked active cases. A1 determines whether other case types need a different uniqueness key. An outbox consumer also needs a per-event/recipient/channel delivery key to avoid duplicate email/in-app records; model it as a unique compound identity rather than relying on a timestamp. Idempotency replays with another payload return 409, and existing completion is returned for the same payload. Do not use hashes for security decisions beyond established-library request identity.

**D3 — challenge and revision provenance:** add OTP `purpose`, `attempts`, `consumedAt` and a challenge identifier; issue and consume atomically. Use library-backed protection for stored secrets, never expose codes in responses/logs. Model active challenge uniqueness by normalized email/purpose if only one active challenge is approved. A normal expiresAt index is **not TTL**: create/document any Mongo TTL index explicitly and retain application expiry checks. Add Document `storagePublicId`, `storageResourceType`, `supersedesId`, `version` and verified reviewer provenance; prevent repeated revisions from increasing trust by themselves. Evidence: `prisma/schema.prisma:164`, `:712`.

**D4 — favorites:** recommended `SavedProperty(userId, propertyId, createdAt)` collection with `@@unique([userId, propertyId])`, indexes on propertyId, and User/Property relation fields if using Prisma relations. Alternatively retain the existing array and use an atomic set operation through a reviewed Mongo command. Do not apply both designs. Backfill distinct valid pairs from `User.savedPropertyIds` (`prisma/schema.prisma:27`), then dual-read/compare before switching.

**D5 — decision-dependent domain fields:**

| Model | Proposed change | Dependency |
|---|---|---|
| ContactRequest | `subject String?`; potentially `phone String?` | A10: existing form has optional phone and subject. |
| TourBooking | `scheduledAt DateTime?`, `timeZone String?`, `version Int @default(0)`; retain date/time for compatibility during migration | A6: timezone/slot policy and legacy parsing. |
| GovtServiceRequest | Optional catalogue service reference plus service-title/fee snapshot | A7: service price authority; matching old serviceType needs review. |
| Transaction / CommissionRecord / PayoutRequest / SurveyTask | Add minor-unit amount fields and currency, immutable accounting event and payout reservation references | A7: currency, precision, ledger and settlement authority. Keep old Float until reconciled. Prisma Int range must cover approved amounts; otherwise choose a supported exact representation and tested JSON DTO. |
| SiteSettings | Stage nullable singleton key, deduplicate, populate one key, then make it required/unique | A11: authoritative record selection. Do not add a unique default across duplicates in one push. |
| Conversation | Unique deterministic direct-conversation key; normalized membership/read watermarks | A1/A9: group/support membership and retention policy. |
| Inquiry | One authoritative assigned agent plus immutable assignment history; separate customer message/internal notes | A6: existing data conflict resolution. Do not bulk copy mixed notes to customerMessage. |

### Migration and rollback procedure

1. **Inventory, read-only first:** record Mongo/Prisma versions, replica-set support, collection/index counts, role literals, duplicate case keys/conversations/settings, dangling IDs, unsafe state combinations, missing arrays, email case collisions and amount ranges. Use redacted counts/IDs; never dump passwords, OTPs, bank values or personal documents into logs.
2. **Backup and restore rehearsal:** verified database snapshot and separate media metadata inventory; restore to isolated staging. Backup availability and production topology are Unverified. No production `db push` until restore is proven.
3. **Expand:** deploy backward-compatible read code and add nullable/defaulted fields/indexes with `pnpm exec prisma db push` against staging first. Do not use `--accept-data-loss` to bypass conflicts. Test generated client and Mongo transactions.
4. **Backfill, resumable batches:** explicit sessionVersion/version zero; normalized role mapping only for known roles; quarantine unknown roles; email collision adjudication; imageUrls from existing imageUrl where empty; decode features losslessly; canonical status mappings approved in section 10; favorites membership; accounting conversions with reconciliation; explicit settings selection. Every batch records migration ID, old/new fields and checkpoint in restricted migration storage.
5. **Enforce:** resolve duplicates before unique indexes; activate active-case key writes and idempotency enforcement transactionally; compare counts, references and business totals; revoke legacy sessions where required. Never seed production to “fix” missing records.
6. **Switch and observe:** move reads to canonical fields, compare old/new metrics, check no pending outbox backlog and no orphan assets. Retain old fields until an agreed observation period passes.
7. **Rollback:** roll app back to a compatible version, pause workers, restore prior field values from migration journal or snapshot as appropriate, replay only unprocessed idempotent events after reconciliation. Remove only new unused indexes/collections after confirming no production writes depend on them. A snapshot rollback loses later writes unless reconciled, so it is not an automatic default. Monetary and notification side effects require compensating events, not blind replay or deletion.

## 6. API contract changes

Use a common envelope compatible with existing callers: success `{ success: true, data, pagination? }`; error `{ success: false, message, code?, fieldErrors? }`. Reuse existing display strings where possible. Pagination `{ page, pageSize, total, hasMore }`, or documented cursor for chat/export. Dates ISO 8601; IDs validated before Prisma; roles `AppRole`; finite bounded numbers; unknown mutation fields rejected. Normalize status once before checking authorization. Return minimal DTOs; never spread raw User/Profile into responses.

Common errors: 400 malformed/schema; 401 missing/expired/revoked session; 403 role/capability forbidden; 404 absent or deliberately concealed out-of-scope resource; 409 duplicate/version/transition conflict; 413 oversized upload; 415 unsupported media; 429 rate limit; 500 redacted server failure. Choose one concealment policy per resource and test it. Existing UI must handle HTTP status, not only a truthy JSON payload.

All route paths below are relative to `/api/v1`. New internal helpers are not new public product features.

| Method / route | Auth / scope | Request and response changes | Specific errors |
|---|---|---|---|
| POST `auth/register`, `auth/login` | Public operation-limited | Normalized email, approved password policy, phone on registration, allowed registration role; safe user DTO and cookie/session | 400, 401, 409, 429 |
| POST `auth/send-otp`, `auth/verify-otp` | Public operation/account-limited | Explicit purpose/challenge; atomic one-time consume; do not return secret codes | 400, 401, 409, 429 |
| POST `auth/forgot-password`, `auth/reset-password` | Limited; valid reset token for reset | Generic recovery acknowledgment; reset consumes once, updates password and sessionVersion | 400, 401, 429 |
| POST `auth/password-change`, `auth/logout`; GET `auth/me` | Current active session | Password proof for change; approved session invalidation on logout; current safe identity | 400, 401, 429 |
| GET/POST `admin/users`; PUT or compatible PATCH `admin/users/:id` | Admin plus user-management capability | AppRole, allowlisted status/profile fields, optimistic version where needed; safe DTO | 400, 403, 404, 409 |
| GET/PUT `admin/permissions` | Approved permission-management authority | `{members, allPermissions}` on read; explicit override array on write including empty array | 400, 403, 409 |
| GET/PUT `user/profile`, `agent/profile` | Self | Omission preserves fields; consistent private DTO; no ciphertext round-trip | 400, 401, 409 |
| GET `properties`, `properties/locations` | Public | Approved visibility only; encoded q/location/type/purpose/price/rooms/safety/sort/page; safe cards and totals | 400 |
| GET `properties/:id` | Public eligible or separate authorized preview | Minimal property/owner DTO, parsed features and gallery; no full profile | 400, 404 |
| GET `properties/:id/analytics` | Public-safe summary only; detailed workflow requires scoped auth | Separate public metrics from internal timeline/remarks/staff DTO | 401, 403, 404 |
| POST/PUT/DELETE `user/properties[/ :id]`, `agent/listings[/ :id]` | Owner or approved agent scope | Unified property schema; protected fields excluded; version/idempotency; approved archive/delete semantics | 400, 403, 404, 409 |
| POST/PUT/DELETE `admin/properties`; PATCH `properties/:id` | Moderation capability | Explicit transition, expectedVersion, rejection reason where required; persisted property DTO | 400, 403, 404, 409 |
| GET/POST/DELETE `user/saved-properties` | Self | propertyId; idempotent membership result and count; no array replacement race | 400, 404 |
| GET/POST `saved-searches`; PATCH/DELETE `saved-searches/:id` | Owner | Versioned typed criteria, title, alertEnabled; stored search DTO | 400, 403/404, 409 |
| GET/POST `user/inquiries`; PATCH `user/inquiries/:id` | Self/owner/assigned agent according to command | propertyId/customer message/idempotency; customer-safe DTO | 400, 403, 404, 409 |
| GET/PUT `admin/leads`, `agent/leads/:id`; POST `admin/leads/assign` | Admin/assigned agent capability | Canonical status and expectedVersion; active target assignment; history result | 400, 403, 404, 409 |
| POST `admin/leads/:id/notes`, `admin/leads/:id/follow-ups`; GET/POST/PUT `follow-ups` | Assigned agent or authorized manager | Bounded notes, validated schedule, scoped assignee, permitted transition | 400, 403, 404, 409 |
| POST `contact` | Public rate-limited | Name, approved optionality of phone/email, subject/message/type/idempotency; saved acknowledgment | 400, 429 |
| GET/POST `tours`; PATCH/DELETE `tours/:id`; admin tours mutations | Customer own record or assigned operator/admin | propertyId/date/time/timezone; normalized action/version; booking DTO | 400, 403, 404, 409 |
| POST `upload` | Authorized actor and category | Multipart file/category; server validated owned asset DTO retaining existing url field | 400, 403, 413, 415, 429 |
| GET/POST `documents`, `verification`; document review endpoints | Owner/assigned worker/reviewer by operation | Valid owned asset/URL, propertyId, type, supersedesId; safe document DTO | 400, 403, 404, 409 |
| POST `properties/:id/verify`, `cases/create` | Owner/authorized staff | property/caseType and idempotency; created/existing active case | 400, 403, 404, 409 |
| GET `cases`, `cases/:id`, `cases/:id/timeline`, `cases/users` | Scoped actor | Queue/filter and cursor; safe eligible-assignee and timeline DTOs | 400, 403/404 |
| POST `cases/:id/{transfer,return,escalate,approve,publish,close}` | Capability plus case scope/state | expectedVersion, validated target/remarks/action; updated case/property projection | 400, 403, 404, 409 |
| GET catalogue; POST `govt-services/applications`, `user/govt-requests`; PUT government/admin request endpoints | Applicant/assigned official/admin | Service reference, owned attachments and approved state transition; minimal applicant DTO | 400, 403, 404, 409 |
| GET/PUT `surveyor/tasks/:id`; admin surveys mutations | Assigned surveyor/authorized admin | Task command, report references, version; reviewer-only rating/compensation | 400, 403, 404, 409 |
| GET/POST `surveyor/payout`; admin payout mutations | Self request/admin accounting authority | Valid server-computed available balance, minor units, idempotency/version | 400, 403, 409 |
| GET/POST `transactions`; GET/PATCH/DELETE `transactions/:id` | Owner read; approved accounting writes | Approved manual ledger command; reject client settlement claims; immutable history | 400, 403, 404, 409 |
| GET/PUT `user-alerts`; POST `admin/notifications` | Owner/admin broadcast | isRead, scoped IDs or all; per-recipient broadcast records and delivery event | 400, 403, 404 |
| GET/POST `chat/conversations`, POST `chat/initiate`; GET/POST `chat/conversations/:id/messages` | Current member/approved initiation | Canonical recipient ID or AppRole; cursor/messages/clientMessageId; safe participant DTO | 400, 403/404, 409 |
| Proposed PATCH `chat/conversations/:id/read` | Member only | lastReadMessageId; monotonic read watermark, scoped to conversation | 400, 403/404 |
| GET dashboards/performance/export/audit; admin tasks CRUD | Capability and organizational scope | Date bounds/timezone/filter/cursor; explicit DTO metrics or formula-safe CSV | 400, 403 |
| Admin blog/services/govt-services/how-it-works/testimonials/settings CRUD | Relevant admin capability | Per-model allowlist and uniqueness; stable public/private DTOs | 400, 403, 404, 409 |

Compatibility rule: inventory all current callers before changing an envelope or method. Prefer adapting shared services and supporting a short, tested alias period to leaving one dashboard behind. Dormant `src` services must not be treated as evidence that a live screen is broken: several hooks have no app/component imports. Remove or repair them only after confirming caller coverage (`src/api/axiosInstance.ts:3`; `src/api/apiConfig.ts:244`).

## 7. Phased implementation plan

Every checkbox is future work. Files listed as new are proposed only; none are created in this phase. Dependencies follow the order below unless explicitly stated. Preserve existing UI fixtures/screenshots and copy strings as regression baselines.

### Phase 0 — close verification gaps and establish a reproducible baseline

- [ ] **T00 — finish coverage and reproducible checks (I41/I42).** Files: remaining `components/ui`, presentation branches, static public pages, package/config/Docker files and test configuration. Steps: record a file-by-file read ledger; inspect remaining handlers and all route method exports; install frozen dependencies in a disposable checkout; replace placeholder build approvals only after reviewing required scripts; align Docker with chosen lockfile; configure noninteractive lint; validate/generate Prisma; typecheck, test and build. Acceptance: complete source coverage ledger and full logs with no unexplained failures; source UI unchanged. Tests: clean checkout install/build plus container startup with test environment. Risk: generated files and network/provider configuration; do not run production seeds. Requires authorization for artifacts, not UI changes.
- [ ] **T01 — regression harness and fixtures.** Files: proposed tests for auth, routes, workflow and browser flows; Jest/config/package only as needed. Steps: reconcile Jest/transformer compatibility through an actual smoke test; create isolated Mongo replica-set fixtures for every AppRole, two users per scope, published/unpublished listings and related records; provider fakes; failure injection. Acceptance: failing regressions reproduce P0 defects and happy paths execute without live personal data. Tests: run fixture cleanup only against allowlisted test DB; concurrency and transaction rollback smoke. Risk: test seed accidentally aimed at real DB; require explicit test-database guard.

### Phase 1 — security and data containment

- [ ] **T02 — canonical authorization and revocation (I01/I02/I03/I14).** Files: `lib/auth*`, `lib/api-auth.ts`, `lib/permissions.ts`, `lib/roles.ts`, `middleware.ts`, all role comparisons in APIs, navigation/shell/login. Steps: normalize legacy input; current-user/session checks; capability plus resource helpers; deny explicit empty grants; map existing routes. Acceptance: uppercase roles work and suspended/revoked users fail immediately; USER cannot access any other user's private record; agent cannot access other assignments. Tests: every role × resource × verb matrix, expired tokens, permission-store failure, revoked cookie/bearer precedence. Risk: changing existing accidental privileges; A1/A2 decision required.
- [ ] **T03 — stop data exposure and unsafe serialization (I04/I08/I11/I13).** Files: property list/detail/analytics/locations, government requests, public property/blog/layout JSON-LD. Steps: fixed public predicate; explicit DTO projection; scope internal analytics; escape JSON-LD. Acceptance: no password/reset/bank/internal remarks in unauthorized JSON/HTML; unpublished IDs return approved denial semantics. Tests: schema assertions against response fields, stored special-character fixtures, script-safe rendering, owner/admin preview positive cases. Risk: downstream consumers expecting excessive fields; update adapters together.
- [ ] **T04 — protect mutations and attachment scope (I05/I06/I07/I09/I10).** Files: owner/agent property PUT, verification submission, cases detail/actions, documents/verification, lead notes/follow-ups, tours PATCH. Steps: server field allowlists; owner/assignment policy; normalize status first; expected state/version guard. Acceptance: forged status/owner/property/assignee fails without any writes or notifications. Tests: tampered IDs/fields, uppercase/lowercase statuses, own/other records, inactive targets. Risk: surveyors require assignment-based attachment rights; do not accidentally require ownership for all workers.
- [ ] **T05 — make delete operations safe (I12).** Files: user/agent/admin property deletes, admin user delete, schema relations and media cleanup. Steps: implement approved archival policy or explicit transactional delete graph; record audit and enqueue asset cleanup; preserve accounting/audit history. Acceptance: failure at each dependent operation leaves consistent data; no dangling saved IDs or lost unrelated records. Tests: populated relation graph, failure injection, simultaneous read/delete, restore rehearsal. Risk: irreversible loss; A3/A9 approval and backup required before production execution.

### Phase 2 — foundational data and workflow correctness

- [ ] **T06 — auth/recovery contracts (I15/I16/I24/I43).** Files: auth routes/forms/context, rate limiter, mailer, seed guards. Steps: normalize email after collision audit, persist phone, shared password policy, purpose-bound atomic OTP/reset consumption, operation/account limits, production SMTP requirements and approved demo behavior. Acceptance: register→login→recover→logout works; one-time actions succeed once; SMTP failure cannot masquerade as real delivery internally. Tests: duplicate email case variants, expired/reused challenges, concurrent reset, SMTP outage, session revocation. Risk: account collisions and visible demo copy A12.
- [ ] **T07 — schema expansion and coordinated events.** Files: proposed schema D1–D3, workflow helpers, notification dispatch and proposed outbox worker/migration scripts. Steps: backup/restore, indexes after dedupe, versions/idempotency, transaction-client propagation and post-commit delivery. Acceptance: no notification for rolled-back work; retry produces one business result; active case uniqueness holds concurrently. Tests: multi-process retry, worker crash before/after delivery, transaction conflicts, DB topology validation. Risk: migration complexity and ambiguous external delivery acknowledgment.
- [ ] **T08 — listing lifecycle/media and trusted values (I18/I20/I31/I38).** Files: property schemas/services/routes/forms, upload/Cloudinary, document review. Steps: unified listing fields; owned media; state machine; persist rejection and timestamps; true safety provenance; legacy features/images repair. Acceptance: create/edit/review/publish/sold-or-rented/archive retains approved data and cannot bypass review; no orphan uploads after failed saves. Tests: all owner/agent/admin paths, invalid numbers/types/URLs, replacement uploads, duplicate commands, public cache refresh. Risk: A3/A4/A9 decisions; do not invent unknown safety presentation.
- [ ] **T09 — case workflow and queues (I19/I20).** Files: case routes/service, property-workflow service, case dialogs/page/navigation. Steps: approved type-specific transitions and assignment policy; atomic claim; eligible assignee query; authorized timeline; close/publication separation; existing tab filters. Acceptance: each approved role handoff completes from intake to closure with matching property state/history; stale action returns 409. Tests: every edge and forbidden edge, parallel transfers, publish-before-review denial, close after publication, notification failures. Risk: A1/A3 product rules and transaction contention.
- [ ] **T10 — profile and protected document lifecycle (I17/I38).** Files: user/agent profile routes, encryption helper, verification/document routes/components. Steps: patch omission semantics, atomic profile write, dedicated key configuration/version, safe DTO; revision linkage, reviewer provenance, private download authorization. Acceptance: editing name preserves bank details; rejected re-upload supersedes rather than duplicates scoring; unauthorized asset access denied. Tests: partial/clear/update payloads, legacy encrypted records, restore/key-version fixtures, assigned surveyor upload. Risk: irreversible key loss; A9 approval for retention/privacy UX.

### Phase 3 — connected customer and operational flows

- [ ] **T11 — public discovery, bookmarks and saved search (I30/I31/I32/I37).** Files: public properties/rent/detail, property service, bookmark/interaction state, saved-search routes/matcher, sitemap/metadata. Steps: server filters/sort/page, abort stale fetches, safe DTOs/404, atomic favorites, event-driven match dedupe, canonical URLs. Acceptance: results match filters across more than 50 records; favorite controls agree; every publication path produces eligible alerts once. Tests: pagination ties, back/forward navigation, request races, withdrawn listing, matching criteria boundary values, sitemap over caps. Risk: A4/A5 unknown-state and missing control approval.
- [ ] **T12 — enquiry/CRM/follow-up/tour correctness (I21/I30/I33).** Files: inquiries/leads/follow-ups/tours routes, CRM modals, property interaction and activity service. Steps: authoritative assignment/status, private notes separation, transactional reassign, idempotent intake/booking, authorized transitions and reminder worker. Acceptance: old agent loses access on reassign; customer cannot see internal notes or confirm own tour; reminders reach approved recipients once. Tests: two-agent competition, retry submits, timezone/past/slot conflict, cancelled reminder and error recovery. Risk: A6 lead privacy/scheduling rules.
- [ ] **T13 — contact, callback and existing CTAs (I22/I43).** Files: contact page/API/model, header callback, WhatsApp helper, career/service controls. Steps: wire named values, confirmed success, subject/phone policy, configured destination and canonical URLs; connect approved CTA destinations. Acceptance: each existing actionable CTA either completes the approved flow or is explicitly listed as blocked by approval; no false success. Tests: contact/admin resolution, invalid input, API failure, duplicate clicks, mobile/desktop WhatsApp destination. Risk: A10/A12 copy and destination decisions.
- [ ] **T14 — government and survey flows (I25/I26).** Files: public service CTA, dedicated user government pages, government/admin request APIs, surveyor/admin survey APIs and dashboards. Steps: service identity, status mapping, active assignee validation, scoped DTOs, survey event integration and reliable client load/error state. Acceptance: application→assignment→processing→resolution and survey→report→review work for intended roles. Tests: unrelated official/surveyor denial, inactive assignee, report failure, reopen, cancelled work. Risk: A1/A6/A7 service and completion rules.
- [ ] **T15 — communication delivery and chat (I23/I28).** Files: notification events/dispatch/mailer/dropdown/alerts, chat routes/UI/events, admin message modal. Steps: outbox consumption, correct isRead, role links, template escaping, chat identity/cursor/dedupe/read state, real send handler. Acceptance: committed events reach intended recipients; failed delivery retry visible operationally; latest chat remains correct after 50 messages/reconnect. Tests: wrong-role links, read/unread isolation, multi-instance behavior, old-conversation race, duplicate message, transport outage. Risk: A8/A9/A12; any new delivery-status UI needs approval.

### Phase 4 — accounting, reporting, administration and release

- [ ] **T16 — accounting invariants (I27).** Files: transaction/commission/payout/survey compensation routes, schema, dashboards and proposed ledger service. Steps: implement approved manual/gateway boundary, minor-unit conversion, reserve balance, immutable transitions and reconciliation. Acceptance: cannot withdraw above earned unreserved amount; retry cannot double-pay; dashboard totals reconcile to ledger. Tests: parallel payout requests, large/negative/NaN values, cancelled/paid replay, rounding fixtures and optional provider callback retries. Risk: financial policy A7; no live money movement in tests.
- [ ] **T17 — reports, exports, tasks and client contracts (I29/I34/I35/I39/I40).** Files: dashboards/overview/performance/export/tasks/audit routes, agent service/hook, property sidebar handlers, dormant src adapters. Steps: correct envelopes and metrics, date ranges, indexed aggregation, bounded exports, formula-safe CSV; align live task API; remove obsolete callers only with proof. Acceptance: dashboard/list/export totals agree for same scope; selected sidebar matches saved entity; reports bounded under target dataset. Tests: month/year boundaries, timezone, zero values, CSV formula/newline/quote cases, access scope and explain/profiling. Risk: A11 metric/export semantics and unknown production scale.
- [ ] **T18 — CMS/settings consistency (I36).** Files: admin/public content APIs, review page, settings/service/blog callers. Steps: schema allowlists, slug conflicts, rating policy, singleton migration, zero-safe values, safe URLs and cache invalidation. Acceptance: admin edits appear on public pages without changing presentation; rejected reviews remain private; zero settings persist; invalid slugs 404. Tests: full CRUD, duplicates, invalid rich content, auth boundaries, refresh/caching. Risk: A11 editorial policy.
- [ ] **T19 — release gate and rollout.** Files: deployment/config/test and operational documentation approved in implementation phase. Steps: complete section 8 matrix, production build/container smoke, test provider delivery, rehearse backup/rollback, verify no UI/copy diffs and no secret output; stage rollout with monitoring. Acceptance: all P0/P1 closed with evidence or explicitly accepted by owner; no unexplained test failure; each approval-dependent feature either decided or held out. Tests: final role journeys, multi-instance retry, outage recovery and artifact diff. Risk: unknown hosting integrations and migration rollback compatibility.

## 8. Testing plan — every flow and role

Use integration tests with real isolated Mongo transactions for scope, relations, races and uniqueness; use provider adapters/fakes for deterministic side effects; browser tests for existing controls and state. Unit tests alone cannot establish transaction or authorization correctness. No production accounts, personal files or payment methods in fixtures.

### Universal test matrix

For every protected endpoint: unauthenticated, expired/revoked session, suspended account, wrong role, correct role/wrong resource, correct owner/assignee, and approved admin override. Test cookie and supported bearer auth, malformed ObjectId/JSON, unknown fields, invalid enum case, bounded pagination, oversized text, injection-shaped input, request replay, concurrent commands and DB failure. Assert status, response projection, DB changes, audit and side effects, including **absence** of writes on denial. Test stale-response handling and duplicate-button prevention in existing UI. UI regression checks must compare markup/classes/text and screenshots for unchanged fixtures; only data-driven content and authorized state behavior should differ.

| Flow | Automated checks | Manual role journey |
|---|---|---|
| F01 | Email normalization/collision, phone/password schema, all 14 role destinations, OTP purpose/expiry/attempts/concurrent consume | Visitor signs up, logs in by both supported paths, refreshes dashboard; each role reaches its existing page. |
| F02 | Session revocation, reset replay, forgot enumeration resistance, SMTP failure, operation limiter and cookie/bearer consistency | User changes/resets password in two sessions, logs out, uses expired link; admin suspends active user. |
| F03 | Role/capability/resource matrix; empty override; invalid role; last-admin policy; PUT/PATCH parity | Admin creates/edits/suspends/reactivates user; hierarchy roles see approved queues; permissions table loads. |
| F04 | Patch absent/null/new bank values, atomic rollback, consistent GET/PUT projection | User/agent/surveyor edits unrelated fields and confirms existing private data remains intact. |
| F05 | Owner/agent/admin create/edit same schema; image gallery, feature round-trip, no moderation-field mutation | All listing creators save with multiple images, reopen edit and verify persistence. |
| F06 | Every approved transition, forbidden transitions, version conflict, reject reason, related-delete rollback | Admin approves/rejects; owner edits approved listing; approved actor marks sold/rented; archive/delete with populated history. |
| F07 | Visibility bypass regression, minimal owner DTO, filter conjunctions, >50 items, sort ties, stale requests, missing IDs | Visitor searches sale/rent, switches filters quickly, navigates detail/back and reaches approved pagination behavior. |
| F08 | Parallel saves/removes, idempotency, invalid/hidden property, shared state | User bookmarks in both responsive views and dashboard; session expiry and failed save recover. |
| F09 | Owner isolation, criteria schema, each publication source, dedupe/retry, disabled alerts | Use API until approved UI exists; confirm the correct user receives only matching eligible listings. |
| F10 | Assignment races, reassignment access removal, private notes projection, status filtering, idempotent enquiry | Buyer enquires; owner sees approved information; admin assigns; agent follows approved pipeline. |
| F11 | Cross-agent deny, schedule/timezone, complete/cancel/missed policy, worker lease and retry | Agent schedules/completes follow-up; intended recipient receives one reminder at approved time. |
| F12 | Actual contact persistence, optionality/subject, callback duplicate, configured WhatsApp URL | Visitor submits contact/callback; admin resolves; each service/careers CTA uses its approved destination. |
| F13 | Mixed-case authorization regression, eligibility, past date/timezone/capacity, concurrent booking | User and approved renter book; operator confirms/completes; customer cancels only as permitted. |
| F14 | MIME spoof/oversize/URL policy, owner/assigned-worker scope, private downloads, orphan cleanup, revision scoring | Owner uploads, reviewer rejects, owner re-uploads, reviewer approves; surveyor attaches assigned report. |
| F15 | All per-type workflow edges, unrelated-reader deny, intake claim race, publish prerequisites, close semantics, transaction failure | LEAD_EXECUTIVE → TEAM_LEADER → relevant verification/survey/QC/management stages according to approved matrix; admin oversight and escalation. Do not assume this linear sequence is the final product rule. |
| F16 | Safe government DTO, service validity, assignee role, state mapping, ownership | Applicant opens existing catalogue, applies; admin assigns; correct official processes; applicant sees matching status. |
| F17 | Survey assignment, reviewer-only rating, report requirement, timestamp reset, event synchronization | Admin assigns, surveyor starts/uploads/completes, reviewer handles outcome and approved reopen. |
| F18 | Ledger reconciliation, minor-unit conversion, payout reservation race, forbidden transition/replay | Agent checks commissions; surveyor requests available payout; authorized admin resolves using approved accounting policy. |
| F19 | If approved: server-priced order, provider callback authenticity through SDK, duplicate/out-of-order event and reconciliation | Sandbox-only checkout/refund/subscription journey after separate scope approval. Otherwise assert no claim of gateway settlement. |
| F20 | Broadcast isRead, per-user read scope, escaped templates, role links, outbox retry/dedupe | Every role receives relevant in-app/email, follows link, reads and refreshes without losing state. |
| F21 | Only if approved: SMS adapter contract, opt-out, retries and duplicate suppression | Test-provider delivery to controlled recipient; provider/consent remain unverified until configured. |
| F22 | Membership, support-role lookup, >50 history, stale poll, send retry, read watermark, two instances | User contacts support; admin replies through existing modal/chat; both reconnect and see correct sender/unread state. |
| F23 | KPI fixtures, start/end/timezone, month/year grouping, pagination, export projection/formulas, tasks/audit scope | Admin filters/reports/exports, updates tasks; agent/team dashboards reflect permitted actual data. |
| F24 | CMS allowlists, moderation, rating, slugs, singleton/zero, HTML sanitization | Admin edits each existing content form; visitor sees correct content/review visibility and configured contact details. |
| F25 | Metadata canonical/OG, safe JSON-LD parser, 404 status, sitemap >caps, robots and publication cache invalidation | Inspect public HTML and sitemap in staging; check actual canonical host and no private listing indexing. |

### Role-specific completion gate

| Roles | Required coverage |
|---|---|
| Visitor | Public search/detail/content/contact/review policy; no access to private dashboards, internal analytics or documents. |
| USER, BUYER, SELLER, RENTER | Each tested separately for registration eligibility and current approved capabilities; own profile/favorites/enquiries/listings/documents/tours/government requests; all cross-user denial cases. Do not equate all four until A1 is decided. |
| AGENT | Own listings, assigned enquiries/leads/notes/follow-ups, commissions, chat; immediate loss of old lead access after reassignment. |
| SURVEYOR | Assigned tasks/reports, approved case stages, own profile/payouts; no self-rating or unrelated documents. |
| GOVERNMENT | Assigned request processing with minimal applicant data; no password/reset/bank leakage or unrelated request access. |
| LEAD_EXECUTIVE, TEAM_LEADER | Separate intake/assignment/transfer permissions and queues, and team dashboard only if approved. |
| VERIFICATION_EXECUTIVE, QUALITY_CHECK | Separate review/approval constraints, authorized document access and auditable outcomes. |
| AREA_MANAGER, STATE_HEAD | Approved geographic/organizational scopes; cannot assume global access from role alone. |
| ADMIN | User/permission/listing/lead/content/report/export operations; sanctioned overrides logged; accounting and deletion follow approved policy. |

Performance targets are **Unverified** until volume and hosting are known. Establish dataset size and latency budgets with owner; record p95 endpoint latency, queries examined/returned, pagination cost, worker lag, transaction conflicts and upload memory. Verify cache headers/publication invalidation and two-instance operation instead of assuming local behavior represents deployment.

## 9. Environment and deployment checklist

Variable names only; no values are reproduced.

| Variable | Use / action |
|---|---|
| `DATABASE_URL` | Prisma Mongo connection (`prisma/schema.prisma:7`); test/production separation, least-privilege access, TLS, replica-set transaction capability and restore test. |
| `JWT_SECRET` | Token auth (`lib/auth.ts:1`); require configured secret, coordinate rotation/session invalidation; no fallback credentials. |
| `ENCRYPTION_KEY` | Private profile encryption (`lib/encryption.ts:4`); add to operational inventory and secure backup, remove implicit production fallback after data compatibility plan. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Upload provider (`lib/cloudinary.ts:3`); test owned resources, privacy mode, quotas and cleanup. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Mail transport (`lib/mailer.ts:1`); production must not silently select test/JSON transport. Verify controlled test delivery and sender configuration. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared limiter (`lib/rate-limit.ts:1`); configure multi-instance rate-limit behavior and provider outage policy. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, recovery and SEO; validate deployed origin and prevent localhost fallback in production (`auth/forgot-password/route.ts:61`, `app/sitemap.ts:1`). |
| `NEXT_PUBLIC_API_BASE_URL` | Parallel Axios layer (`src/api/axiosInstance.ts:3`); verify whether unused constant or intentional relative-origin behavior; do not hardcode another origin without need. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Present in env inventory; no matching source use was found. Wire through approved configuration instead of fallback number (`lib/whatsapp.ts:6`). |
| `NEXT_PUBLIC_ENABLE_PAYMENT`, `NEXT_PUBLIC_ENABLE_REVIEWS`, `NEXT_PUBLIC_DEBUG_MODE` | Present in example inventory; no matching application consumers were found. Document as inactive or implement only after approved semantics. Public-prefixed variables cannot hold secrets. |
| `NODE_ENV`, `NEXT_STANDALONE` | Environment-dependent limiter/mailer/build behavior; verify build/runtime configuration (`lib/rate-limit.ts:42`, `next.config.mjs:1`, `Dockerfile:1`). |

Environment-file presence is not proof that values are valid or deployed. Provider credentials, sender domains, cloud permissions, hosting replicas, production records and scheduled jobs are **Unverified**.

- [ ] Freeze package manager and supported Node version, retain matching lockfile and prove frozen install. Resolve `pnpm-workspace.yaml:1` placeholders and Docker `npm ci`/lockfile mismatch (`Dockerfile:8`).
- [ ] Generate Prisma from checked-in schema in CI, validate, typecheck, run noninteractive lint, unit/integration/browser tests and production build; Google-font/build network availability must be tested (`app/layout.tsx:1`).
- [ ] Separate build-time from runtime environment; no `.env` values or full provider responses in logs/artifacts. Ensure server-only secrets are never bundled into clients.
- [ ] Confirm Mongo transactions, indexes and backup/restore before schema expansion; use `prisma db push`, staged backfills and reconciliation. Never run `db:clear` or demo seeds against production (`package.json:13`, `prisma/clear.ts:45`).
- [ ] Inspect existing seeded users by role/count without printing credentials; rotate/remove demo access according to A12 (`prisma/seed.ts:95`). Seeds create multiple dependent records and are not a substitute for migrations (`prisma/seed.ts:127`).
- [ ] Configure worker scheduling, authenticated job invocation, event leases/dedupe and monitoring for outbox, saved-search alerts, reminders and asset cleanup; no scheduler is proven by source alone.
- [ ] Configure trusted reverse-proxy IP handling, shared rate limiting, secure cookie behavior and CSRF/origin protection; test origin/proxy topology instead of assuming headers are trustworthy (`lib/rate-limit.ts:47`).
- [ ] Verify private/public Cloudinary delivery and lifecycle, real SMTP transport and retry behavior. No test mail fallback in production.
- [ ] Verify chat on the real instance topology; process-local EventEmitter is not shared transport (`lib/chat/events.ts:5`).
- [ ] Review CSP and external URLs after functionality tests; existing Next config includes permissive script directives (`next.config.mjs:1`). Tightening must be tested with existing third-party components without visual changes.
- [ ] Verify canonical origin, real 404s, sitemap, public cache invalidation, staff noindex policy, health checks and redacted error logging.
- [ ] Release with P0/P1 regression evidence, rollback-compatible schema and monitored staged deployment. No deployment or schema push is authorized by this analysis document alone.

## 10. Needs my approval

These are decisions, not implemented changes. The recommended option is explicit so approval can be concrete. Security containment that does not depend on a product decision should still lead the implementation phase.

| Approval | Current code / uncertainty | Recommendation and what is blocked |
|---|---|---|
| A1 — role and organizational policy | Enum has 14 roles, while legacy role strings, UI lowercasing and hierarchy case rules disagree (`prisma/schema.prisma:587`; `lib/roles.ts:9`; `lib/navigation.ts:206`). Geographic scoping is not established by the cited routes. | Approve a role × action × resource-scope matrix. Use canonical enum roles, deny unknown roles, explicitly grant surveyor case participation and TEAM_LEADER team access only where intended. Decide registration roles, admin overrides and who may manage permissions. No new role/dashboard design. |
| A2 — session semantics | Logout clears cookie only and JWT is one hour (`auth/logout/route.ts:7`; `lib/auth.ts:9`). | Immediately revoke on suspension/role/password change. Decide whether ordinary logout revokes only current session or every session; dedicated sessions required for per-device behavior. Any new “logout all devices” control requires UI approval. |
| A3 — listing/case lifecycle and retention | Owner can alter state; case closure resets property to pending; many deletes remove operational history (`user/properties/[id]/route.ts:77`; `property-workflow.service.ts:143`). | Central state machine; editing critical verified fields triggers re-review; closure preserves publication unless explicit withdrawal; sold/rented separate from verification. Recommend archive as routine delete. Approve detailed transitions, owner privileges, relisting, hard-delete retention and commission trigger. Existing button copy cannot be silently changed to explain archival. |
| A4 — trust, safety and unknown data | Schema initializes safety numbers; pages fabricate defaults/features (`prisma/schema.prisma:109`; `properties/[id]/page.tsx:95`). | Use evidenced scores only. Approve scoring inputs/thresholds and how unknown is represented inside existing components. Any new label, placeholder copy or changed appearance is blocked until approved. Do not remove legitimate scores by numeric-value matching. |
| A5 — missing search/saved-search controls | Public search caps 50 and saved-search API has no found UI consumer (`properties/page.tsx:48`; `saved-searches/route.ts:29`). | Backend pagination/sort and saved-search correctness first. Approve whether to add visible pagination/sort/save-search/manage-alert controls. No designs or new visible elements in this phase. |
| A6 — CRM/privacy/scheduling policy | Owner versus agent assignment is ambiguous; user-facing activity can reveal contact details; tour dates are strings; survey self-rating is writable (`user/inquiries/route.ts:120`; `user/activity/route.ts:133`; `tours/route.ts:22`; `surveyor/tasks/[id]/route.ts:55`). | One authoritative agent assignment, customer message separated from internal notes, minimum recipient disclosure. Decide status vocabulary, lead duplicate policy, transfer visibility, renter booking eligibility, timezone/slots, reminders, survey reopening and reviewer rating authority. |
| A7 — financial/service business rules | Transaction/payout records exist without a found payment gateway; service application uses free-text serviceType (`transactions/route.ts:28`; `surveyor/payout/route.ts:45`; `prisma/schema.prisma:209`). | Treat as manual accounting until gateway explicitly approved. Decide currency/precision, price authority, commission accrual, earning availability, payout reservation, refund/settlement evidence and deletion prohibition. New checkout/subscription features require separate scope/UI approval. |
| A8 — notifications and SMS | In-app/email are best-effort; scheduler and SMS implementation not found (`lib/notifications/dispatch.ts:51`; `lib/notifications.ts:75`). | Approve event→recipient→channel matrix, reminders/timezone, consent/opt-out and retry limits. Recommend in-app plus configured transactional email first. SMS/provider and any new preference/delivery-status UI require approval. |
| A9 — private data and retention | General upload returns public-style cloud URLs; profile includes bank details; case/chat history retention unspecified (`upload/route.ts:58`; `prisma/schema.prisma:75`). | Private KYC/bank access by minimum required role, signed downloads, versioned storage provenance and audited retention. Decide internal-note visibility, chat retention and data erasure exceptions. New masking, consent, confirmation or document-access UI needs approval. |
| A10 — contact and CTA destinations | Form subject not persisted and optional phone conflicts with API; careers and verification buttons are inert (`contact/page.tsx:83`, `:94`; `careers/page.tsx:37`; `services/land-verification/page.tsx:42`). | Persist subject; recommend phone optional when a valid reply email exists, matching existing visible form. Decide callback contact requirement, careers application destination and service CTA action. No invented job application or upload flow. |
| A11 — metric, export and editorial definitions | Synthetic revenue, capped/current-page exports, default marketing stats, review login/API mismatch (`agent/dashboard/route.ts:38`; `PropertiesTab.tsx:224`; `prisma/schema.prisma:545`; `review/page.tsx:93`). | Define KPI formulas/timezone, export filtered-all versus current-page, editorial versus live stats, reviewer identity/auth, blog publication state and settings authority. Recommend filtered authorized dataset for exports and evidence-backed financial metrics. New report controls or copy changes require approval. |
| A12 — existing copy/demo limitations | Login shows demo actions; admin message success includes mock text (`LoginForm.tsx:18`; `UsersTab.tsx:145`). | Disable privileged production demo access and connect real send logic. Approve any visible demo removal or replacement of mock/success wording; the hard UI/copy freeze otherwise prevents those visible edits. |
| A13 — artifact-producing verification | Install/build/lint setup generate files, conflicting with analysis-only single-file constraint (`package.json:7`, `:9`). | Approve implementation/verification in an isolated checkout so clean install, lint setup, build, tests and browser artifacts can run. No production DB/provider writes without their separately established scope. |

### Coverage closeout and approval boundary

Covered: source inventory, auth and role model, public property/content routes, dashboard API families, listing and case services, CRM, tours, favorites/saved searches, government/surveys, documents/uploads, profile/bank handling, notifications/email, chat, monetary records, reports/exports, SEO, schema, environment usage and deployment scripts. The plan connects client actions to server checks, persistence, side effects and response/state defects with source citations.

Not completed/verified: exhaustive line-by-line presentation review, clean installation, production build, completed lint run, passing existing tests (none found), browser execution, real Mongo data/index/topology inspection, provider delivery/privacy configuration, hosting jobs/replicas, real payments/SMS/subscriptions and production deployment. These are recorded gaps with phase-0/testing/deployment checks, not assumed successes.

**Only `IMPLEMENTATION_PLAN.md` is created by this phase. Stop here and wait for approval before implementing any fix, generating additional repository artifacts, changing UI/copy, pushing schema or deploying.**
