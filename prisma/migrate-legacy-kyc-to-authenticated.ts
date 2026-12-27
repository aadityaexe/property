/**
 * Migrates legacy public Cloudinary KYC / verification documents to authenticated storage (I38 / A9).
 *
 * DRY-RUN by default — prints counts and document IDs only (never URLs or PII).
 * Usage:
 *   npx tsx prisma/migrate-legacy-kyc-to-authenticated.ts              # dry-run
 *   npx tsx prisma/migrate-legacy-kyc-to-authenticated.ts --execute    # requires explicit --confirm-target on non-test DB
 */
import { PrismaClient } from '@prisma/client';
import cloudinary from '../lib/cloudinary';

const isExecute = process.argv.includes('--execute');
const confirmTarget = process.argv.includes('--confirm-target');
const dbUrl = process.env.DATABASE_URL || '';

function assertSafeTarget() {
  if (!isExecute) return;
  const lower = dbUrl.toLowerCase();
  if (!lower.includes('property_test') && !lower.includes('localhost') && !confirmTarget) {
    throw new Error('Refusing to execute KYC migration on non-test DB without --confirm-target.');
  }
}

async function main() {
  assertSafeTarget();
  const prisma = new PrismaClient();
  try {
    const legacyDocs = await prisma.document.findMany({
      where: {
        OR: [
          { storagePublicId: { isSet: false } as any },
          { storagePublicId: null },
        ],
      },
      select: { id: true, url: true, type: true },
      take: 500,
    });

    console.log('[KYC migration] mode:', isExecute ? 'EXECUTE' : 'DRY-RUN');
    console.log('[KYC migration] legacy documents found:', legacyDocs.length);

    if (!isExecute) {
      console.log('[KYC migration] Dry-run complete. No assets downloaded or modified.');
      return;
    }

    let migrated = 0;
    let skipped = 0;
    for (const doc of legacyDocs) {
      if (!doc.url || !doc.url.startsWith('https://res.cloudinary.com/')) {
        skipped++;
        continue;
      }
      const isDoc =
        doc.type === 'application/pdf' ||
        doc.type === 'application/msword' ||
        doc.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      const resourceType = isDoc ? 'raw' : 'image';

      const uploaded = await cloudinary.uploader.upload(doc.url, {
        folder: 'bharat-bhoomi/documents',
        resource_type: resourceType,
        type: 'authenticated',
        unique_filename: true,
      });

      await prisma.document.update({
        where: { id: doc.id },
        data: {
          storagePublicId: uploaded.public_id,
          storageResourceType: resourceType,
        },
      });
      migrated++;
    }

    console.log('[KYC migration] done:', { migrated, skipped });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[KYC migration] FAILED:', err.message);
  process.exit(1);
});
