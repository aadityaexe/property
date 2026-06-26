import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  const agents = await db.user.findMany({ where: { role: 'agent' } })
  for (const agent of agents) {
    const leads = await db.leadAssignment.findMany({
      where: { agentId: agent.id }
    })
    console.log(`Agent ${agent.email} has ${leads.length} leads assigned.`)
  }
}

main().finally(() => db.$disconnect())
