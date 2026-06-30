import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const properties = await prisma.property.findMany();
  console.log(`Found ${properties.length} properties to migrate...`);

  let updated = 0;
  for (const p of properties) {
    let newListingType = 'Apartment';
    if (p.title.includes('Villa')) newListingType = 'Villa';
    else if (p.title.includes('Land') || p.title.includes('Plot') || p.title.includes('Decimal')) newListingType = 'Land';
    else if (p.title.includes('Office') || p.title.includes('Warehouse') || p.title.includes('Shop') || p.title.includes('Commercial')) newListingType = 'Commercial';
    else if (p.title.includes('House') || p.title.includes('Duplex')) newListingType = 'Duplex';

    // If listingType was 'sale' or 'rent', it means purpose was not set and we should migrate it.
    let newPurpose = p.purpose;
    if (p.listingType === 'sale' || p.listingType === 'rent') {
      newPurpose = p.listingType;
    }

    await prisma.property.update({
      where: { id: p.id },
      data: {
        listingType: newListingType,
        purpose: newPurpose
      }
    });
    updated++;
  }

  console.log(`Successfully updated ${updated} properties.`);
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
