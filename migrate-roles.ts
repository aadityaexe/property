import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Migrating User roles to uppercase AppRole format...");

  const users = await prisma.user.findMany();
  let updatedCount = 0;

  for (const user of users) {
    if (user.role && user.role !== user.role.toUpperCase()) {
      let uppercaseRole = user.role.toUpperCase();
      // handle specific mappings if needed (e.g. govt-partner -> GOVERNMENT)
      if (uppercaseRole === 'GOVT-PARTNER') uppercaseRole = 'GOVERNMENT';
      
      await prisma.user.update({
        where: { id: user.id },
        data: { role: uppercaseRole as any }
      });
      updatedCount++;
    }
  }

  console.log(`Migration complete. Updated ${updatedCount} users.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
