import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function check() {
  const admin = await db.user.findFirst({ where: { role: 'admin' }});
  console.log("Admin:", admin?.id, admin?.email);

  const agents = await db.user.findMany({ where: { role: 'agent' }});
  console.log("Agents:", agents.map(a => ({ id: a.id, email: a.email, role: a.role })));

  const inquiries = await db.inquiry.findMany({ take: 3 });
  console.log("Inquiries:", inquiries.map(i => ({ id: i.id, userId: i.userId, propertyId: i.propertyId })));
}

check()
  .catch(console.error)
  .finally(() => db.$disconnect());
