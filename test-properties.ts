import { GET } from './app/api/v1/properties/route';
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

async function run() {
  const req = new NextRequest('http://localhost:3000/api/v1/properties?pageSize=3');
  try {
    const res = await GET(req);
    console.log("Status:", res.status);
    console.log("Body:", await res.json());
  } catch (err) {
    console.error("Error:", err);
  }
}

run();
