import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';
import { notifyLeadStatusChange } from '@/lib/notifications';

/**
 * Single Lead Detail API — admin/team
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;

  const inquiry = await db.inquiry.findUnique({
    where: { id },
    include: {
      property: {
        select: { id: true, title: true, price: true, location: true, imageUrl: true, listingType: true, ownerId: true },
      },
      user: {
        select: { id: true, email: true, firstName: true, lastName: true, phone: true, createdAt: true },
      },
      leadAssignments: {
        include: {
          agent: { select: { id: true, firstName: true, lastName: true, email: true } },
          assignedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { assignedAt: 'desc' },
      },
      followUps: {
        orderBy: { scheduledAt: 'desc' },
        include: {
          assignedTo: { select: { id: true, firstName: true, lastName: true } },
        },
      },
    },
  });

  if (!inquiry) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  // Also get audit logs for this lead
  const auditLogs = await db.auditLog.findMany({
    where: { entityType: 'inquiry', entityId: id },
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return NextResponse.json({ success: true, data: { ...inquiry, auditLogs } });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const body = await req.json();
  const { leadStatus, status, priority, isQualified, isConnected, notes, source } = body || {};

  const existing = await db.inquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  const data: any = {};
  if (leadStatus !== undefined) data.leadStatus = leadStatus;
  if (status !== undefined) data.status = status;
  if (priority !== undefined) data.priority = priority;
  if (isQualified !== undefined) data.isQualified = isQualified;
  if (isConnected !== undefined) data.isConnected = isConnected;
  if (notes !== undefined) data.notes = notes;
  if (source !== undefined) data.source = source;

  const updated = await db.inquiry.update({ where: { id }, data });

  await logLeadAction(auth.user.userId, 'lead.status_changed', id, {
    changes: data,
    previous: {
      leadStatus: existing.leadStatus,
      status: existing.status,
      isQualified: existing.isQualified,
      isConnected: existing.isConnected,
    },
  });

  if (leadStatus && leadStatus !== existing.leadStatus) {
    // We need to fetch the lead with user to get the name
    const leadWithUser = await db.inquiry.findUnique({ where: { id }, include: { property: true } });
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;

  try {
    await Promise.all([
      db.leadAssignment.deleteMany({ where: { inquiryId: id } }),
      db.followUp.deleteMany({ where: { inquiryId: id } }),
    ]);
    await db.inquiry.delete({ where: { id } });

    await logLeadAction(auth.user.userId, 'lead.deleted', id);

    return NextResponse.json({ success: true, message: 'Lead deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
