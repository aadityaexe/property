import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const stage = searchParams.get('stage') || '';

  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const where: Record<string, unknown> = {};

  if (auth.user.role === 'agent') {
    where.OR = [
      { userId: auth.user.userId },
      { contact: { assignedToId: auth.user.userId } }
    ];
  }
  if (stage) where.stage = stage;

  const [deals, total] = await Promise.all([
    db.cRMDeal.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { contact: { select: { id: true, name: true, email: true } } },
    }),
    db.cRMDeal.count({ where }),
  ]);

  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);

  return NextResponse.json({ success: true, data: deals, total, page, pageSize, totalValue });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const { title, contactId, propertyId, stage, value, notes, closingDate } = body;

  if (!title) {
    return NextResponse.json({ success: false, message: 'title is required' }, { status: 400 });
  }

  const deal = await db.cRMDeal.create({
    data: {
      userId: auth.user.userId,
      title,
      contactId: contactId || undefined,
      propertyId: propertyId || undefined,
      stage: stage || 'New Lead',
      value: value ? parseFloat(value) : undefined,
      notes,
      closingDate: closingDate ? new Date(closingDate) : undefined,
    },
  });

  return NextResponse.json({ success: true, data: deal }, { status: 201 });
}
