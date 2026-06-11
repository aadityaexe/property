# /scripts — Development & Migration Utilities

These files are **one-off debug/migration scripts** used during development. They are **not** part of the application.

## Files

| File | Purpose |
|------|---------|
| `check-db.ts` | Check database connectivity and basic queries |
| `check-slugs.js` | Verify service slugs are correctly set in the DB |
| `fix-db.js` | One-off data fix script |
| `get_admin.js` | Fetch admin user details from DB |
| `migrate-properties.ts` | Migration script for property data |
| `migrate-purpose.ts` | Migration script to add purpose field to properties |
| `test-api.js` | Manual API endpoint testing |
| `test-deal.js` | Test deal/inquiry flow |
| `test_delete.js` | Test property deletion API |
| `test_delete_db.js` | Test direct DB deletion |
| `test_delete_db2.js` | Secondary DB deletion test |
| `update-images.js` | Script to update image URLs in DB |

## Running Scripts

```bash
# TypeScript scripts — run with tsx
npx tsx scripts/check-db.ts

# JavaScript scripts — run with node
node scripts/test-api.js
```

> ⚠️ These scripts connect to the production database by default. Use with caution.
