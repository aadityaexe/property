import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function run() {
  try {
    const assignments = await db.leadAssignment.findMany({
      skip: 0,
      take: 15,
      orderBy: { assignedAt: 'desc' },
      include: {
        inquiry: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            property: { select: { id: true, title: true, location: true } },
          },
        },
        agent: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    console.log("Success! Found", assignments.length);
  } catch (err) {
    console.error("Prisma error:", err);
  } finally {
    await db.$disconnect();
  }
}
run();
