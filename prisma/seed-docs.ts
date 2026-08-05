import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Finding properties and users to attach documents to...')
  const properties = await db.property.findMany({ take: 10, include: { owner: true } })
  const users = await db.user.findMany({ take: 10, where: { role: 'USER' as any } })

  const docs = []
  
  for (let i = 0; i < 5; i++) {
    docs.push({
      title: `Property Deed ${i + 1}`,
      url: `https://example.com/doc${i}.pdf`,
      type: 'deed',
      status: i % 2 === 0 ? 'verified' : 'pending',
      propertyId: properties[i]?.id,
      userId: properties[i]?.ownerId,
    })
  }

  for (let i = 0; i < 5; i++) {
    docs.push({
      title: `ID Proof ${i + 1}`,
      url: `https://example.com/id${i}.pdf`,
      type: 'id_proof',
      status: i === 0 ? 'rejected' : 'pending',
      userId: users[i]?.id,
    })
  }

  for (const doc of docs) {
    if (!doc.userId) continue;
    await db.document.create({ data: doc })
  }

  console.log('Successfully seeded documents!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
