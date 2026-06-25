import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function getHashedPassword(password: string) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

const OLD_DEMO_USERS = [
  { role: 'user', email: 'user@property.com' },
  { role: 'agent', email: 'agent@property.com' },
  { role: 'admin', email: 'admin@property.com' },
  { role: 'surveyor', email: 'surveyor@property.com' },
  { role: 'team', email: 'team@property.com' },
  { role: 'government', email: 'govt@property.com' },
]

async function main() {
  console.log('Restoring old demo users to database...')
  const passwordHash = await getHashedPassword('Password@123')

  for (const { role, email } of OLD_DEMO_USERS) {
    try {
      const user = await db.user.upsert({
        where: { email },
        update: { password: passwordHash },
        create: {
          email,
          password: passwordHash,
          firstName: 'Demo',
          lastName: role.charAt(0).toUpperCase() + role.slice(1),
          role: role,
          status: 'active'
        }
      })
      console.log(`Upserted ${email} as ${role}`)
    } catch (err) {
      console.error(`Error for ${email}:`, err)
    }
  }

  console.log('Done.')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())
