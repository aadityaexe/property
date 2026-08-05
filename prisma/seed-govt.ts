import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Finding government users...')
  const govtUser = await db.user.findFirst({
    where: { email: 'demo_government1@bharatbhoomi.com' }
  })
  
  if (!govtUser) {
    console.log('No demo government user found.')
    return
  }
  
  // Find a random user to be the applicant
  const applicant = await db.user.findFirst({
    where: { role: 'USER' as any }
  })
  
  if (!applicant) {
     console.log('No applicant found')
     return;
  }

  const GOVT_SERVICES = [
    { name: "Mutation (Dakhil Kharij)", fee: 2500, status: "pending" },
    { name: "Land Measurement (Mapi)", fee: 5000, status: "in_progress" },
    { name: "LPC Issuance", fee: 1500, status: "action_required" },
    { name: "Registry Deed Copy", fee: 800, status: "completed" },
    { name: "Property Tax Payment", fee: 500, status: "pending" },
  ]
  
  console.log('Creating govt requests for Pooja...')
  let count = 0
  for (const srv of GOVT_SERVICES) {
    await db.govtServiceRequest.create({
      data: {
        userId: applicant.id,
        serviceType: srv.name,
        status: srv.status,
        fee: srv.fee,
        assignedToId: govtUser.id,
      }
    })
    count++
  }
  
  console.log(`Successfully created and assigned ${count} requests!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
