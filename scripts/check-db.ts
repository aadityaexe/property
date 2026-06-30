import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const properties = await prisma.property.findMany({
    select: { listingType: true, purpose: true }
  });
  
  const types = [...new Set(properties.map(p => p.listingType))];
  const purposes = [...new Set(properties.map(p => p.purpose))];
  
  console.log('Stored listingTypes:', types);
  console.log('Stored purposes:', purposes);
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
