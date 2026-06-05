import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function testWorkflow() {
  console.log("Starting test...");
  
  // 1. Get a random user
  const user = await prisma.user.findFirst({ where: { role: 'user' } });
  if (!user) throw new Error("No user found");
  
  // 2. Get a govt service
  const service = await prisma.govtService.findFirst();
  if (!service) throw new Error("No govt service found");
  
  console.log("Found User:", user.email, "and Service:", service.name);
  
  // 3. Create request
  const req = await prisma.govtServiceRequest.create({
    data: {
      userId: user.id,
      serviceType: service.name,
      status: 'pending',
      fee: service.fee,
      notes: "Test request workflow",
    }
  });
  
  console.log("Created request:", req.id);
  
  // 4. Find government user
  const govtUser = await prisma.user.findFirst({ where: { role: 'government' } });
  if (!govtUser) throw new Error("No government user found");
  
  // 5. Assign request
  const updatedReq = await prisma.govtServiceRequest.update({
    where: { id: req.id },
    data: { assignedToId: govtUser.id, status: 'in_progress' }
  });
  
  console.log("Assigned request to:", govtUser.email);
  
  // 6. Delete it to clean up
  await prisma.govtServiceRequest.delete({ where: { id: req.id } });
  console.log("Workflow tested successfully and cleaned up.");
}

testWorkflow()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
