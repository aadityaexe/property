const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const gs = await prisma.govtService.findFirst();
  if (!gs) {
    console.log('No govt service to delete.');
    return;
  }
  console.log('Trying to delete govt service:', gs.id);

  try {
    await prisma.govtService.delete({ where: { id: gs.id } });
    console.log('Successfully deleted!');
  } catch (err) {
    console.error('Delete failed:', err.message);
  }
}

run().catch(console.error).finally(() => prisma.$disconnect());
