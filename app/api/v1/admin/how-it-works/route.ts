import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const steps = await db.howItWorksStep.findMany({
      orderBy: { stepNumber: 'asc' },
    });
    return NextResponse.json({ success: true, data: steps });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { stepNumber, title, description } = body || {};
    const step = await db.howItWorksStep.create({
      data: { stepNumber: Number(stepNumber), title, description },
    });
    return NextResponse.json({ success: true, data: step });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { id, stepNumber, title, description } = body || {};
    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    const updateData: Record<string, any> = {};
    if (stepNumber !== undefined) updateData.stepNumber = Number(stepNumber);
    if (title !== undefined) updateData.title = String(title).trim();
    if (description !== undefined) updateData.description = String(description).trim();

    const step = await db.howItWorksStep.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ success: true, data: step });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    await db.howItWorksStep.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
