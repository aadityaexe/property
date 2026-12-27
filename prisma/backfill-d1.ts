/**
 * D1 Backfill Script (DRY-RUN by default).
 *
 * Usage (test / staging ONLY after backup & restore rehearsal):
 *   npx tsx prisma/backfill-d1.ts              # dry-run: counts only, no writes
 *   npx tsx prisma/backfill-d1.ts --execute    # applies updates to allowlisted test DB
 *
 * Safety guards:
 * - Refuses to execute against non-test URLs unless --confirm-target is explicitly supplied.
 * - Prints redacted counts only (never PII, passwords, OTPs, or bank data).
 */
import { PrismaClient } from '@prisma/client';

const isExecute = process.argv.includes('--execute');
const confirmTarget = process.argv.includes('--confirm-target');
const dbUrl = process.env.DATABASE_URL || '';

function assertSafeTarget() {
  if (!isExecute) return;
  const lower = dbUrl.toLowerCase();
  const looksLocalOrTest =
    lower.includes('test') || lower.includes('localhost') || lower.includes('127.0.0.1');
  if (!looksLocalOrTest && !confirmTarget) {
    throw new Error(
      'Refusing to execute D1 backfill against a non-test database without --confirm-target.'
    );
  }
}

async function main() {
  assertSafeTarget();
  const prisma = new PrismaClient();
  try {
    const missingOrNull = (field: string) => ({
      OR: [{ [field]: { isSet: false } }, { [field]: null }],
    });

    const [usersMissingSv, propsMissingVersion, propsEmptyImages, inquiriesMissingVersion, casesMissingVersion] =
      await Promise.all([
        prisma.user.count({ where: missingOrNull('sessionVersion') as any }).catch(() => 0),
        prisma.property.count({ where: missingOrNull('version') as any }).catch(() => 0),
        prisma.property.count({
          where: { imageUrl: { not: null }, imageUrls: { isEmpty: true } },
        }),
        prisma.inquiry.count({ where: missingOrNull('version') as any }).catch(() => 0),
        prisma.case.count({ where: missingOrNull('version') as any }).catch(() => 0),
      ]);

    console.log('[D1 backfill] mode:', isExecute ? 'EXECUTE' : 'DRY-RUN');
    console.log('[D1 backfill] counts:', {
      usersMissingSessionVersion: usersMissingSv,
      propertiesMissingVersion: propsMissingVersion,
      propertiesWithImageUrlButEmptyGallery: propsEmptyImages,
      inquiriesMissingVersion,
      casesMissingVersion,
    });

    if (!isExecute) {
      console.log('[D1 backfill] Dry-run complete. Re-run with --execute on an isolated test DB.');
      return;
    }

    // Backfill imageUrls from single imageUrl where imageUrls is empty
    const propsToFix = await prisma.property.findMany({
      where: { imageUrl: { not: null }, imageUrls: { isEmpty: true } },
      select: { id: true, imageUrl: true },
    });

    let updatedGalleries = 0;
    for (const p of propsToFix) {
      if (p.imageUrl) {
        await prisma.property.update({
          where: { id: p.id },
          data: { imageUrls: [p.imageUrl] },
        });
        updatedGalleries++;
      }
    }

    // Mongo-safe backfill for missing/null numeric version fields via $runCommandRaw
    const backfillZeroField = async (collection: string, field: string) => {
      const res: any = await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { $or: [{ [field]: { $exists: false } }, { [field]: null }] },
            u: { $set: { [field]: 0 } },
            multi: true,
          },
        ],
      });
      return res?.nModified ?? 0;
    };

    const [svFixed, propVerFixed, inqVerFixed, caseVerFixed] = await Promise.all([
      backfillZeroField('User', 'sessionVersion'),
      backfillZeroField('Property', 'version'),
      backfillZeroField('Inquiry', 'version'),
      backfillZeroField('Case', 'version'),
    ]);

    console.log('[D1 backfill] updated:', {
      propertyGalleries: updatedGalleries,
      userSessionVersion: svFixed,
      propertyVersion: propVerFixed,
      inquiryVersion: inqVerFixed,
      caseVersion: caseVerFixed,
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[D1 backfill] FAILED:', err.message);
  process.exit(1);
});
