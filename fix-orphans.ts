import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function fixOrphans() {
  console.log("Finding all LeadAssignments...");
  const assignments = await db.leadAssignment.findMany();
  let deletedCount = 0;
  for (const a of assignments) {
    const inquiry = await db.inquiry.findUnique({ where: { id: a.inquiryId } });
    if (!inquiry) {
      console.log(`Deleting orphaned LeadAssignment ${a.id} (inquiry ${a.inquiryId} missing)`);
      await db.leadAssignment.delete({ where: { id: a.id } });
      deletedCount++;
    }
  }
  console.log(`Deleted ${deletedCount} orphaned LeadAssignments.`);
}

fixOrphans()
  .catch(console.error)
  .finally(() => db.$disconnect());
