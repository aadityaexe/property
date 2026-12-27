# Bharat Bhoomi Solutions — Staging Checklist (`fix/flow-audit`)

> **Safety:** Never point staging at `property_db` or live production SMTP/Cloudinary accounts. Do **not** merge into `main` until all staging checks pass.

## 1. Hosting & Auto-Deploy Confirmation (Do Before Pushing)
- Repo contains `Dockerfile`, `.dockerignore`, and `docker-compose.yml` (AWS ECS/Secrets Manager comments).
- Codebase defaults `NEXT_PUBLIC_SITE_URL` to `https://property-henna.vercel.app`, indicating Vercel may be connected externally.
- **Action required:** In Vercel / AWS settings, verify that Preview/Staging deploys for branch `fix/flow-audit` use **separate staging env vars** (never production `DATABASE_URL`, `SMTP_*`, or `CLOUDINARY_*`).

## 2. Environment Variable Names to Set in Staging (no values here)
- `DATABASE_URL` — Isolated staging MongoDB replica set (e.g., `property_staging` or `property_test`)
- `JWT_SECRET` — Dedicated staging HS512 secret
- `ENCRYPTION_KEY` — Dedicated staging AES-256-GCM key (**mandatory** in `NODE_ENV=production`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Dedicated staging/sandbox Cloudinary account
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Mailtrap/sandbox SMTP (never live customer addresses)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — Dedicated staging Redis (or omit only for single-instance testing)
- `NEXT_PUBLIC_SITE_URL` — Staging preview URL (no trailing slash)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — Staging test WhatsApp number
- `ALLOW_DEMO_LOGINS` — Leave `false`/unset to verify production demo block, or temporarily `true` only on private staging
- `NODE_ENV=production`

## 3. Separate Database Setup, Schema Push & Backfills
1. Confirm `DATABASE_URL` points to the staging database name (NOT `property_db`).
2. Run:
   ```bash
   pnpm install --frozen-lockfile
   pnpm exec prisma validate
   pnpm exec prisma db push
   pnpm exec prisma generate
   ```
   Never use `--accept-data-loss`.
3. Backfills (dry-run first, then execute):
   ```bash
   npx tsx prisma/backfill-d1.ts
   npx tsx prisma/backfill-d1.ts --execute --confirm-target

   npx tsx prisma/backfill-saved-properties.ts
   npx tsx prisma/backfill-saved-properties.ts --execute --confirm-target
   ```
4. If staging contains legacy encrypted/plaintext `bankDetails` (dry-run first):
   ```bash
   OLD_ENCRYPTION_KEY=<old> NEW_ENCRYPTION_KEY=<new> npx tsx prisma/reencrypt-bank-details.ts --encrypt-plaintext
   OLD_ENCRYPTION_KEY=<old> NEW_ENCRYPTION_KEY=<new> npx tsx prisma/reencrypt-bank-details.ts --encrypt-plaintext --execute --confirm-target
   ```
5. After staging deploy, dry-run legacy KYC migration:
   ```bash
   npx tsx prisma/migrate-legacy-kyc-to-authenticated.ts
   ```
   Run with `--execute --confirm-target` only against staging Cloudinary assets.

## 4. Browser Test List — All 14 Roles
| Role | Staging Browser Checks |
|---|---|
| `VISITOR` | Home, `/properties` search/sort, `/rent`, `/properties/<id>` (404 on invalid/pending), `/contact` (email-only submit + error state), `/careers` Apply → `/contact`, `/services/land-verification` → `/contact`, `/blog/<slug>`. |
| `USER` | Signup (8+ chars, phone), login (cookie), `/auth/me`, profile partial edit preserves `bankDetails`, support chat initiate/send/read, logout. |
| `BUYER` | Save/remove favorite (`SavedProperty`), create enquiry on approved listing, confirm denied on other user's doc/case (`403`). |
| `SELLER` | Create listing with gallery images, verify self-approve blocked (`403`), edit price of approved listing → resets to `pending`, upload doc & open via cookie signed download link, create verification case. |
| `RENTER` | Book site tour (valid IST future slot succeeds; past slot `400`), self-confirm uppercase `CONFIRMED` denied (`403`). |
| `AGENT` | Create/edit listing (editing non-critical field on Active listing succeeds; self-approve `403`), view scoped leads & `?status=` filter, create follow-up, confirm denied on other agent's lead notes (`403`), dashboard shows real monthly commissions. |
| `SURVEYOR` | View assigned task, upload report doc (unassigned property `403`), complete task (self-rating ignored), request valid payout (`200`) and overdraw (`409`). |
| `GOVERNMENT` | View assigned application, update status (`in_progress` maps to `processing` in user view), confirm response contains no `password`/`resetToken`. |
| `LEAD_EXECUTIVE` | See unassigned intake case, claim atomically, transfer to `TEAM_LEADER` (`PROPERTY_VERIFICATION`) or `VERIFICATION_EXECUTIVE` (`GOVERNMENT_SERVICES`). |
| `TEAM_LEADER` | Receive transferred case, transfer to `VERIFICATION_EXECUTIVE` (or return to `LEAD_EXECUTIVE`), confirm unassigned case doc download denied (`403`). |
| `VERIFICATION_EXECUTIVE` | Receive case, open assigned property docs via signed download link, transfer to `SURVEYOR` (`PROPERTY_VERIFICATION`). |
| `QUALITY_CHECK` | Receive post-survey case, transfer to `AREA_MANAGER` (or return to `SURVEYOR`). |
| `AREA_MANAGER` | Receive QC-approved case, transfer to `STATE_HEAD` (or return to `QUALITY_CHECK`). |
| `STATE_HEAD` | Receive AM-reviewed case, transfer to `ADMIN` (or return to `AREA_MANAGER`). |
| `ADMIN` | Approve/reject listing, assign lead, verify case publish & close (listing stays published), broadcast notification (`isRead: false`), export CSV (cursor batched, formula escaped), update singleton `SiteSettings` with `0`, manage users/roles (self-suspend blocked), archive property (`status: 'archived'`), manage payout transitions. |

## 5. Automated Smoke Check (Against Staging)
```bash
BASE_URL=https://<staging-url> npx tsx scripts/e2e-roles.ts
```
Verify **42/42 passed** once `ENCRYPTION_KEY` is configured in staging.
