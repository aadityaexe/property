import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';
  const contactId = searchParams.get('contactId') || '';
  const dealId = searchParams.get('dealId') || '';

  const where: any = { AND: [] };

  // Agent can only see activities for their assigned contacts
  if (auth.user.role === 'agent') {
    where.AND.push({
      OR: [
        { userId: auth.user.userId },
        { contact: { assignedToId: auth.user.userId } },
      ],
    });
  }

  if (type) where.AND.push({ type });
  if (status) where.AND.push({ status });
  if (contactId) where.AND.push({ contactId });
  if (dealId) where.AND.push({ dealId });

  // Clean up empty AND
  if (where.AND.length === 0) delete where.AND;

  const [activities, total] = await Promise.all([
    db.cRMActivity.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    db.cRMActivity.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: activities, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { type, title, contactId, dealId, notes, dueDate } = body;

  if (!type || !title) {
    return NextResponse.json(
      { success: false, message: 'type and title are required' },
      { status: 400 }
    );
  }

  // Agent can only add activities for their assigned contacts
  if (auth.user.role === 'agent' && contactId) {
    const contact = await db.cRMContact.findUnique({ where: { id: contactId } });
    if (contact?.assignedToId !== auth.user.userId) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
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
