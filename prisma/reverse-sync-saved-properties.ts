/**
 * Reverse-syncs SavedProperty join collection back into legacy User.savedPropertyIds
 * for rollback recovery (handles BOTH added and removed favorites!).
 *
 * DRY-RUN by default. Pass --execute on property_test / staging.
 */
import { PrismaClient } from '@prisma/client';

const isExecute = process.argv.includes('--execute');
const confirmTarget = process.argv.includes('--confirm-target');
const dbUrl = process.env.DATABASE_URL || '';

function assertSafe() {
  if (!isExecute) return;
  const lower = dbUrl.toLowerCase();
  if (!lower.includes('property_test') && !lower.includes('localhost') && !confirmTarget) {
    throw new Error('Refusing to execute reverse-sync on non-test DB without --confirm-target');
  }
}

async function main() {
  assertSafe();
  const prisma = new PrismaClient();
  try {
    const [users, savedRows] = await Promise.all([
      prisma.user.findMany({ select: { id: true, savedPropertyIds: true } }),
      prisma.savedProperty.findMany({ select: { userId: true, propertyId: true } }),
    ]);

    const byUser = new Map<string, string[]>();
    for (const row of savedRows) {
      const list = byUser.get(row.userId) || [];
      if (!list.includes(row.propertyId)) list.push(row.propertyId);
      byUser.set(row.userId, list);
    }

    let changed = 0;
    for (const user of users) {
      const desired = (byUser.get(user.id) || []).slice().sort();
      const current = (user.savedPropertyIds || []).slice().sort();
      const differs =
        desired.length !== current.length ||
        desired.some((val, idx) => val !== current[idx]);
      if (!differs) continue;
      changed++;
      if (isExecute) {
        await prisma.user.update({
          where: { id: user.id },
          data: { savedPropertyIds: { set: desired } },
        });
      }
    }

    console.log('[I32 reverse-sync] mode:', isExecute ? 'EXECUTE' : 'DRY-RUN', 'usersToUpdate:', changed);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[I32 reverse-sync] FAILED:', err.message);
  process.exit(1);
});
