import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logAction } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || ''; // pending, completed, missed
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));

  const where: any = {};
  
  if (status) where.status = status;

  // Scoping: Agents only see their assigned follow-ups
  if ((auth.user.role || '').toUpperCase() === 'AGENT') {
    where.assignedToId = auth.user.userId;
  }

  const [followUps, total] = await Promise.all([
    db.followUp.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { scheduledAt: 'asc' },
      include: {
        inquiry: {
          include: {
            user: { select: { firstName: true, lastName: true, phone: true, email: true } },
            property: { select: { title: true } },
          },
        },
        assignedTo: { select: { firstName: true, lastName: true } },
      },
    }),
    db.followUp.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: followUps, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { inquiryId, assignedToId, type, scheduledAt, notes } = body || {};

  if (!scheduledAt || !inquiryId) {
    return NextResponse.json(
      { success: false, message: 'scheduledAt and inquiryId are required' },
      { status: 400 }
    );
  }

  const userRole = (auth.user.role || '').toUpperCase();
  const isAgent = userRole === 'AGENT';

  // Determine assignTo — if agent, can only assign to themselves (unless admin/team)
  let targetAssignee = assignedToId || auth.user.userId;
  if (isAgent && assignedToId && assignedToId !== auth.user.userId) {
    return NextResponse.json({ success: false, message: 'Agents can only assign follow-ups to themselves' }, { status: 403 });
  }

  if (isAgent) {
    const inquiry = await db.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) {
      return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
    }
    if (inquiry.assignedAgentId !== auth.user.userId && inquiry.agentId !== auth.user.userId) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
  }

  const followUp = await db.followUp.create({
    data: {
      inquiryId,
      assignedToId: targetAssignee,
      type: type || 'call',
      scheduledAt: new Date(scheduledAt),
      notes,
      status: 'pending',
    },
  });

  await logAction({
    userId: auth.user.userId,
    action: 'followup.created',
    entityType: 'followUp',
    entityId: followUp.id,
    details: { inquiryId, assignedToId: targetAssignee, type, scheduledAt },
  });

  return NextResponse.json({ success: true, data: followUp }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { id, status, outcome, notes, completedAt, type, scheduledAt } = body || {};

  if (!id) {
    return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
  }

  const existing = await db.followUp.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Follow-up not found' }, { status: 404 });
  }

  // Scoping check for agents
  if ((auth.user.role || '').toUpperCase() === 'AGENT' && existing.assignedToId !== auth.user.userId) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const data: any = {};
  if (status !== undefined) data.status = status;
  if (outcome !== undefined) data.outcome = outcome;
  if (notes !== undefined) data.notes = notes;
  if (type !== undefined) data.type = type;
  if (scheduledAt !== undefined) data.scheduledAt = new Date(scheduledAt);
  if (completedAt !== undefined) data.completedAt = new Date(completedAt);
  else if (status === 'completed' && !existing.completedAt) data.completedAt = new Date();

  const updated = await db.followUp.update({ where: { id }, data });

  if (status === 'completed' && existing.status !== 'completed') {
    await logAction({
      userId: auth.user.userId,
      action: 'followup.completed',
      entityType: 'followUp',
      entityId: id,
      details: { outcome, notes },
    });
  }

  return NextResponse.json({ success: true, data: updated });
}
