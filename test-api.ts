import { POST } from './app/api/v1/admin/leads/assign/route';
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const db = new PrismaClient();

async function run() {
  const admin = await db.user.findFirst({ where: { role: 'admin' }});
  const token = jwt.sign(
    { userId: admin.id, role: admin.role, email: admin.email },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '1d' }
  );

  const req = new NextRequest('http://localhost:3000/api/v1/admin/leads/assign', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inquiryId: '6a23bfc87fd9b6aa45f9c6ca',
      agentId: '6a23bfc47fd9b6aa45f9c6a3', // Kavita dummy
      notes: 'test notes'
    })
  });

  const res = await POST(req);
  console.log("Status:", res.status);
  console.log("Body:", await res.json());
}

run().catch(console.error).finally(() => db.$disconnect());
