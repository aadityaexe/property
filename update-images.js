const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const result = await prisma.property.updateMany({
    where: { imageUrl: { contains: 'unsplash' } },
    data: { imageUrl: null }
  });
  console.log('Updated', result.count, 'properties to remove broken unsplash images.');
}
main().finally(() => prisma.$disconnect());
