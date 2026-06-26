const { PrismaClient } = require('@prisma/client')

const db = new PrismaClient()
const LAST_NAMES = ['Kumar', 'Sharma', 'Singh', 'Verma', 'Patel', 'Das', 'Gupta', 'Mehta']

async function main() {
  const users = await db.user.findMany({
    where: { lastName: 'Dummy' }
  })
  
  for (const user of users) {
    const randomLastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
    await db.user.update({
      where: { id: user.id },
      data: { lastName: randomLastName }
    })
    console.log(`Updated ${user.firstName} Dummy -> ${user.firstName} ${randomLastName}`)
  }
  
  console.log("Done updating dummy names!")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
