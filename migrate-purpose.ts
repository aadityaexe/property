import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function migrateProperties() {
  console.log("Migrating properties purpose...");
  const result = await db.property.updateMany({
    where: { purpose: 'sell' },
    data: { purpose: 'sale' }
  });
  console.log(`Migrated ${result.count} properties from 'sell' to 'sale'.`);
}

migrateProperties()
  .catch(console.error)
  .finally(() => db.$disconnect());
