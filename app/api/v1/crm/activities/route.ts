import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';

  const where: Record<string, unknown> = { userId: auth.user.userId };
  if (type) where.type = type;
  if (status) where.status = status;

  const [activities, total] = await Promise.all([
    db.cRMActivity.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
      },
    }),
    db.cRMActivity.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: activities, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { type, title, contactId, dealId, notes, dueDate } = body;

  if (!type || !title) {
    return NextResponse.json(
      { success: false, message: 'type and title are required' },
      { status: 400 }
    );
  }

  const activity = await db.cRMActivity.create({
    data: {
      userId: auth.user.userId,
      type,
      title,
      contactId: contactId || undefined,
      dealId: dealId || undefined,
      notes,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      status: 'pending',
    },
  });

  return NextResponse.json({ success: true, data: activity }, { status: 201 });
}
