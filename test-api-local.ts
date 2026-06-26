import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  const agent = await db.user.findUnique({ where: { email: 'agent@property.com' } })
  if (!agent) throw new Error('Agent not found')

  const token = jwt.sign(
    { userId: agent.id, role: agent.role, email: agent.email },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '1d' }
  )

  const res = await fetch('http://localhost:3000/api/v1/agent/leads', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  const data = await res.json()
  console.log(JSON.stringify(data, null, 2))
}

main().finally(() => db.$disconnect())
