import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const deal = await db.cRMDeal.findFirst({
    where: { id, userId: auth.user.userId },
    include: {
      contact: true,
      activities: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!deal) return NextResponse.json({ success: false, message: 'Deal not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: deal });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.cRMDeal.findFirst({ where: { id, userId: auth.user.userId } });
  if (!existing) return NextResponse.json({ success: false, message: 'Deal not found' }, { status: 404 });

  const body = await req.json();
  const { title, stage, value, notes, closingDate } = body;

  const updated = await db.cRMDeal.update({
    where: { id },
    data: {
      title,
      stage,
      value: value !== undefined ? parseFloat(value) : undefined,
      notes,
      closingDate: closingDate ? new Date(closingDate) : undefined,
    },
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.cRMDeal.findFirst({ where: { id, userId: auth.user.userId } });
  if (!existing) return NextResponse.json({ success: false, message: 'Deal not found' }, { status: 404 });

  await db.cRMDeal.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Deal deleted' });
}
