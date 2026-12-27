# Bharat Bhoomi Solutions — Production Runbook

> **Safety reminder:** Never run `db:clear` or demo seeds against production. Never run `prisma db push --accept-data-loss`.

## 1. Required Environment Variables (names only — no values)
- `DATABASE_URL` — MongoDB replica-set URI (TLS enabled, least-privilege user)
- `JWT_SECRET` — Strong random HS512 signing secret (rotate carefully; invalidates sessions)
- `ENCRYPTION_KEY` — Dedicated AES-256-GCM key for private profile/payout bank details (**mandatory** in production)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Media & authenticated KYC storage
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Real transactional email (**mandatory** in production; silent Ethereal fallback is disabled)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — Multi-instance shared rate limiting
- `NEXT_PUBLIC_SITE_URL` — Canonical deployed origin (e.g. `https://...`, no localhost)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — Configured business WhatsApp number
- `ALLOW_DEMO_LOGINS` — Leave **unset** or `false` in production (privileged demo logins are blocked server-side)
- `NODE_ENV=production`

## 2. Backup & Restore Rehearsal
1. Trigger a full MongoDB Atlas snapshot (or `mongodump --archive --gzip`) and confirm completion.
2. Restore the snapshot into an isolated staging cluster/database.
3. Record baseline collection counts (`User`, `Property`, `Inquiry`, `Document`, `Case`, `PayoutRequest`, `CommissionRecord`, `TourBooking`).
4. Verify no duplicate `email` (case-insensitive) or duplicate `SiteSettings` documents before enforcing unique indexes.

## 3. Schema Push & Backfills (**Run BEFORE deploying new app code**)
1. Confirm `DATABASE_URL` points to the target database name (never guess).
2. Run:
   ```bash
   pnpm exec prisma validate
   pnpm exec prisma db push
   pnpm exec prisma generate
   ```
   Do **not** pass `--accept-data-loss`.
3. Run dry-run first, then execute:
   ```bash
   npx tsx prisma/backfill-d1.ts
   npx tsx prisma/backfill-d1.ts --execute --confirm-target
   ```
   Verify `userSessionVersion`, `propertyVersion`, `inquiryVersion`, `caseVersion`, and `propertyGalleries` counts match inventory.
4. Backfill `SavedProperty` join collection from legacy `User.savedPropertyIds`:
   ```bash
   npx tsx prisma/backfill-saved-properties.ts
   npx tsx prisma/backfill-saved-properties.ts --execute --confirm-target
   ```

## 4. Legacy Public KYC File Migration (Dry-Run First)
1. Inventory legacy documents with no `storagePublicId`:
   ```bash
   npx tsx prisma/migrate-legacy-kyc-to-authenticated.ts
   ```
2. After verifying Cloudinary credentials and quotas on a staging copy, run with `--execute --confirm-target`.
3. Confirm `/api/v1/documents/:id/download?redirect=1` serves short-lived signed URLs for owner, `ADMIN`, and assigned `SURVEYOR`/case reviewer, and returns `403` for everyone else.
4. Retain old public copies during the observation window; delete only after signed downloads are verified end-to-end.

## 5. Deploy & Smoke Tests
1. Deploy new application build (`pnpm install --frozen-lockfile && pnpm run build`).
2. Verify smoke checks:
   - Unauthenticated `GET /api/v1/properties?status=pending` returns only `approved`/`active`.
   - `GET /api/v1/properties/<invalid>` returns HTTP `404`.
   - `GET /api/v1/properties/<approved>` contains no `owner.profile`.
   - `POST /api/v1/auth/login` rejects privileged demo emails (`403`).
   - Password change invalidates an older JWT (`401`).
   - Contact form saves to `ContactRequest` (email-only works; inline error shown on failure).
   - Document link opens via `/api/v1/documents/:id/download?redirect=1` using cookie auth.
   - Admin broadcast writes `isRead: false` and appears in recipient dropdown.
   - Parallel payout requests never exceed available earned balance.
   - JSON-LD scripts contain escaped Unicode (`\u003c`), not raw `</script>`.

## 6. Rollback Procedure
1. Roll back application deployment to the previous immutable release.
2. Pause any background/scheduled workers.
3. Additive D1–D4 fields (`sessionVersion`, `version`, `archivedAt`, `SavedProperty`, etc.) are backward-compatible with old code; **do not** drop collections/indexes until traffic is stable.
4. If data corruption occurred, restore the pre-deploy MongoDB snapshot into a recovery database and reconcile writes before switching `DATABASE_URL`.
5. For monetary or notification side effects, issue compensating records rather than deleting audit history.
