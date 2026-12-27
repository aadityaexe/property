import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const { type, scheduledAt, notes } = (await req.json()) || {};

  if (!type || !scheduledAt) {
    return NextResponse.json({ success: false, message: 'Type and scheduled time are required' }, { status: 400 });
  }

  const existing = await db.inquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  const userRole = (auth.user.role || '').toUpperCase();
  const isAdmin = userRole === 'ADMIN';
  const isAssigned =
    existing.assignedAgentId === auth.user.userId || existing.agentId === auth.user.userId;

  if (!isAdmin && !isAssigned) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  // Determine who to assign the follow-up to.
  // Defaults to the agent assigned to the lead, otherwise the user creating it.
  const assignedToId = existing.assignedAgentId || auth.user.userId;

  const followUp = await db.followUp.create({
    data: {
      inquiryId: id,
      assignedToId,
      type,
      scheduledAt: new Date(scheduledAt),
      notes,
      status: 'pending'
    }
  });

  await logLeadAction(auth.user.userId, 'followup.created', id, {
    followUpId: followUp.id,
    type,
    scheduledAt,
    notes
  });

  return NextResponse.json({ success: true, data: followUp });
}
