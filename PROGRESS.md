# Bharat Bhoomi Solutions — Implementation Progress

Last updated: 2026-12-27 (branch `fix/flow-audit` — Part 1, 2, 3 complete)

## Release Decision
- **Staging:** **GO** — All automated checks pass, live `property_test` MongoDB replica-set tests pass (`db push`, backfill, legacy missing fields, `sessionVersion` revocation, `OTP.purpose`, 5× parallel `P2034` payouts, `SavedProperty`, atomic case claim, `explain` index verification).
- **Production:** **NO-GO** until (1) backup/restore rehearsal + `db push` + `backfill-d1.ts` + `backfill-saved-properties.ts` run on a production snapshot per [PRODUCTION_RUNBOOK.md](PRODUCTION_RUNBOOK.md), (2) legacy public KYC assets migrated via `prisma/migrate-legacy-kyc-to-authenticated.ts`, (3) staging browser E2E + live SMTP/Cloudinary smoke tests pass, and (4) blocked decisions below are finalized.

## Part 3 Production Preparation Deliverables
- `prisma/migrate-legacy-kyc-to-authenticated.ts` — Dry-run-by-default script to migrate legacy public Cloudinary KYC files to `authenticated` storage.
- `PRODUCTION_RUNBOOK.md` — Backup, restore rehearsal, env var names, `db push`, backfills before new code, KYC migration, smoke tests, and rollback.

## Blocked Items (Awaiting Hosting / Product / UI Approval)
- **I30 (Outbox & reminder worker):** Waiting on hosting capability decision (scheduled/background worker for `OutboxEvent` and due follow-up/saved-search alerts).
- **I43 (Visible demo login buttons/emails in `LoginForm.tsx`):** Server-side prod block is active (`403`); visible removal requires A12 UI approval.
- **Mock chat toast copy (`components/admin/UsersTab.tsx:145`):** Requires A12 UI approval.
- **A7 Commission calculation/accrual rules:** Manual accounting only; automated commission rules await product decision.

## Key Commits on `fix/flow-audit` (no push)
- `6173c0f` — Fix audit findings (WIP, not yet verified on DB)
- `e606ca7` — Verify on `property_test`: `sessionVersion`, `OTP.purpose`, `P2034` payouts, signed docs, contact inline error
- `5302eb4` — I20: atomic case intake claiming and `CASE_TYPE_FLOWS` transition rules
- `a26086a` — I32: move favorites to atomic `SavedProperty` collection with backfill
- `3116fa3` — I33: validate tour date and time in `Asia/Kolkata`
- `901f322` — I18: unify `propertyCreateSchema` and add `parsePropertyFeatures` helper
- `f403a54` — I23: escape HTML in all remaining notification email templates
- `8f0d9ef` — I25: point public service CTA to `/dashboard/user/govt-services`
- `5349d51` — I28: chat newest-page cursor pagination and read watermark endpoint
- `eb0922d` — I31: add server-side `sort` and `minSafety` filter to public properties API
- `817cb9b` — I35: bound admin export queries and project safe user fields
- `09f5586` — I36: singleton zero-safe `SiteSettings` and CMS field allowlists

## Final Verification Results
- Recorded in final chat output after `tsc`, `next lint`, `jest`, and `pnpm run build` finish.
