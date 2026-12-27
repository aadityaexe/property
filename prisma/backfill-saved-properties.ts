/**
 * Backfill SavedProperty join collection from legacy User.savedPropertyIds (I32).
 * Dry-run by default. Pass --execute on property_test / staging.
 */
import { PrismaClient } from '@prisma/client';

const isExecute = process.argv.includes('--execute');
const confirmTarget = process.argv.includes('--confirm-target');
const dbUrl = process.env.DATABASE_URL || '';

function assertSafe() {
  if (!isExecute) return;
  const lower = dbUrl.toLowerCase();
  if (!lower.includes('property_test') && !lower.includes('localhost') && !confirmTarget) {
    throw new Error('Refusing to execute saved-property backfill on non-test DB without --confirm-target');
  }
}

async function main() {
  assertSafe();
  const prisma = new PrismaClient();
  try {
    const users = await prisma.user.findMany({
      where: { savedPropertyIds: { isEmpty: false } },
      select: { id: true, savedPropertyIds: true },
    });
    const pairs: Array<{ userId: string; propertyId: string }> = [];
    for (const u of users) {
      const unique = Array.from(new Set(u.savedPropertyIds || []));
      for (const propertyId of unique) {
        pairs.push({ userId: u.id, propertyId });
      }
    }
    console.log('[I32 backfill] mode:', isExecute ? 'EXECUTE' : 'DRY-RUN', 'pairs:', pairs.length);
    if (!isExecute) return;

    let inserted = 0;
    for (const pair of pairs) {
      await prisma.savedProperty.upsert({
        where: { userId_propertyId: pair },
        create: pair,
        update: {},
      });
      inserted++;
    }
    console.log('[I32 backfill] upserted:', inserted);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[I32 backfill] FAILED:', err.message);
  process.exit(1);
});
