import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const steps = await db.howItWorksStep.findMany({
      orderBy: { stepNumber: 'asc' },
    });
    return NextResponse.json({ success: true, data: steps });
  } catch (error: any) {
    console.error('Error fetching how it works steps:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
