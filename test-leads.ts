import { GET } from './app/api/v1/admin/leads/assign/route';
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

async function run() {
  const req = new NextRequest('http://localhost:3000/api/v1/admin/leads/assign?page=1&pageSize=15');
  // Mock req headers for testing requireRole
  req.headers.set('authorization', 'Bearer MOCK_TOKEN');
  try {
    const res = await GET(req);
    console.log("Status:", res.status);
    console.log("Body:", await res.json());
  } catch (err) {
    console.error("Error:", err);
  }
}

run();
