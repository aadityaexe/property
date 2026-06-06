import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function migrateProperties() {
  console.log("Migrating properties...");
  const result = await db.property.updateMany({
    where: { status: 'active' },
    data: { status: 'approved' }
  });
  console.log(`Migrated ${result.count} properties from 'active' to 'approved'.`);
}

migrateProperties()
  .catch(console.error)
  .finally(() => db.$disconnect());
