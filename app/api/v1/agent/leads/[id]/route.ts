import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';
import { notifyLeadStatusChange } from '@/lib/notifications';

/**
 * Agent Scoped Lead Detail API
 * Allows agent to view and update leads that are actively assigned to them.
 */

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ['agent']);
  if (!isAuthenticated(auth)) return auth;

  const { id: inquiryId } = await params;

  // Verify assignment
  const assignment = await db.leadAssignment.findFirst({
    where: {
      inquiryId,
      agentId: auth.user.userId,
      status: 'active',
    },
  });

  if (!assignment) {
    return NextResponse.json({ success: false, message: 'Forbidden or Lead not found' }, { status: 403 });
  }

  const inquiry = await db.inquiry.findUnique({
    where: { id: inquiryId },
    include: {
      property: {
        select: { id: true, title: true, location: true, price: true, imageUrl: true, listingType: true },
      },
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
      followUps: {
        where: { assignedToId: auth.user.userId },
        orderBy: { scheduledAt: 'asc' },
      },
    },
  });

  if (!inquiry) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: inquiry });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, ['agent']);
  if (!isAuthenticated(auth)) return auth;

  const { id: inquiryId } = await params;
  const body = await req.json();
  const { leadStatus, priority, notes } = body || {};

  // Verify assignment
  const assignment = await db.leadAssignment.findFirst({
    where: {
      inquiryId,
      agentId: auth.user.userId,
      status: 'active',
    },
  });

  if (!assignment) {
    return NextResponse.json({ success: false, message: 'Forbidden or Lead not found' }, { status: 403 });
  }

  const existing = await db.inquiry.findUnique({ where: { id: inquiryId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  const data: any = {};
  if (leadStatus !== undefined) data.leadStatus = leadStatus;
  if (priority !== undefined) data.priority = priority;
  if (notes !== undefined) data.notes = notes;

  const updated = await db.inquiry.update({
    where: { id: inquiryId },
    data,
  });

  // Audit log
  await logLeadAction(auth.user.userId, 'lead.status_changed', inquiryId, {
    changes: data,
    previousLeadStatus: existing.leadStatus,
  });

  if (leadStatus && leadStatus !== existing.leadStatus) {
    const leadWithUser = await db.inquiry.findUnique({ where: { id: inquiryId }, include: { property: true } });
    if (leadWithUser && leadWithUser.userId) {
      await notifyLeadStatusChange(
        leadWithUser.userId,
        leadWithUser.property?.title || 'Property',
        existing.leadStatus,
        leadStatus
      );
    }
  }

  return NextResponse.json({ success: true, data: updated });
}
