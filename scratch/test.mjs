import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function test() {
  try {
    const res = await Promise.all([
      db.user.count(),
      db.property.count({ where: { status: 'active' } }),
      db.property.count({ where: { status: 'pending' } }),
      db.document.count(),
      db.document.count({ where: { status: 'pending' } }),
      db.commissionRecord.findMany({ select: { amount: true, status: true } }),
      db.inquiry.count(),
      db.inquiry.count({ where: { status: 'new' } }),
      db.tourBooking.count(),
      db.tourBooking.count({ where: { status: 'pending' } }),
      db.user.findMany({ select: { role: true, createdAt: true } }),
      db.property.findMany({ select: { listingType: true, createdAt: true } }),
    ]);
    console.log(res);
  } catch (e) {
    console.error(e);
  } finally {
    await db.$disconnect();
  }
}

test();
