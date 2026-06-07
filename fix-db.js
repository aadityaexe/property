const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const properties = await prisma.property.findMany();
  for (const p of properties) {
    let newPurpose = p.listingType; // seed accidentally put 'sale'/'rent' in listingType
    if (newPurpose !== 'sale' && newPurpose !== 'rent') {
      newPurpose = p.purpose; // fallback if already fixed
    }

    let newType = 'Apartment';
    const title = p.title.toLowerCase();
    if (title.includes('villa') || title.includes('house') || title.includes('duplex')) newType = 'Villa';
    if (title.includes('land') || title.includes('plot') || title.includes('decimal')) newType = 'Land';
    if (title.includes('office') || title.includes('retail') || title.includes('warehouse')) newType = 'Commercial';

    await prisma.property.update({
      where: { id: p.id },
      data: {
        purpose: newPurpose,
        listingType: newType.toLowerCase()
      }
    });
  }
  console.log('Fixed', properties.length, 'properties in the database (mapped purpose and listingType correctly).');
}

main().finally(() => prisma.$disconnect());
