import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Finding government users...')
  const govtUsers = await db.user.findMany({
    where: { role: 'government' }
  })
  
  if (govtUsers.length === 0) {
    console.log('No government users found.')
    return
  }
  
  // Assign to ALL government users found, to be safe. Or just the first one.
  const govtUser = govtUsers.find(u => u.email === 'demo_government1@bharatbhoomi.com') || govtUsers[0]
  
  console.log(`Found government user: ${govtUser.firstName} ${govtUser.lastName} (${govtUser.email})`)
  
  console.log('Assigning unassigned requests to this user...')
  const updated = await db.govtServiceRequest.updateMany({
    where: { assignedToId: null },
    data: { assignedToId: govtUser.id }
  })
  
  console.log(`Successfully assigned ${updated.count} requests!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
