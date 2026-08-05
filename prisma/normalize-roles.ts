import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  console.log('Syncing MongoDB User roles to uppercase enum values...');

  // Use raw MongoDB collection operations to update any legacy lowercase role strings
  const collection = (db as any).$callMongo ? null : null;
  
  // Update via Prisma raw command or loop
  const roleMap: Record<string, string> = {
    admin: 'ADMIN',
    agent: 'AGENT',
    user: 'USER',
    buyer: 'BUYER',
    seller: 'SELLER',
    renter: 'RENTER',
    surveyor: 'SURVEYOR',
    government: 'GOVERNMENT',
    'govt-partner': 'GOVERNMENT',
    team: 'TEAM_LEADER',
  };

  for (const [oldRole, newRole] of Object.entries(roleMap)) {
    try {
      const res = await (db as any).$runCommandRaw({
        update: 'User',
        updates: [
          {
            q: { role: oldRole },
            u: { $set: { role: newRole } },
            multi: true,
          },
        ],
      });
      console.log(`Migrated role "${oldRole}" -> "${newRole}":`, res);
    } catch (e: any) {
      console.error(`Failed to migrate "${oldRole}":`, e.message);
    }
  }

  console.log('Role normalization complete.');
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
