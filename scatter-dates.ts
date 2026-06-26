import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Scattering createdAt dates to make charts look realistic...')
  
  const now = new Date()
  
  // Random date generator (last 6 months)
  const getRandomDate = () => {
    const daysAgo = Math.floor(Math.random() * 180) // up to ~6 months
    const d = new Date(now)
    d.setDate(now.getDate() - daysAgo)
    return d
  }
  
  const users = await db.user.findMany({ select: { id: true } })
  for (const u of users) {
    await db.user.update({
      where: { id: u.id },
      data: { createdAt: getRandomDate() }
    })
  }
  
  const properties = await db.property.findMany({ select: { id: true } })
  for (const p of properties) {
    await db.property.update({
      where: { id: p.id },
      data: { createdAt: getRandomDate() }
    })
  }

  const inquiries = await db.inquiry.findMany({ select: { id: true } })
  for (const i of inquiries) {
    await db.inquiry.update({
      where: { id: i.id },
      data: { createdAt: getRandomDate() }
    })
  }

  console.log(`Updated ${users.length} users, ${properties.length} properties, and ${inquiries.length} inquiries with past dates.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
