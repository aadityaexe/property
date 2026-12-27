import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

/**
 * Agent Scoped Leads API
 * Returns ONLY leads assigned to this specific agent via LeadAssignment
 */

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['agent']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const status = searchParams.get('status') || '';

  // Only get leads actively assigned to this agent
  const where: any = {
    agentId: auth.user.userId,
    status: 'active',
    ...(status ? { inquiry: { leadStatus: status } } : {}),
  };

  const assignments = await db.leadAssignment.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { assignedAt: 'desc' },
    include: {
      inquiry: {
        include: {
          property: {
            select: { id: true, title: true, location: true, price: true, imageUrl: true, listingType: true },
          },
          user: {
            select: { id: true, firstName: true, lastName: true, email: true, phone: true },
          },
          followUps: {
            where: { assignedToId: auth.user.userId, status: 'pending' },
            orderBy: { scheduledAt: 'asc' },
            take: 3,
          },
        },
      },
      assignedBy: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  const total = await db.leadAssignment.count({ where });

  // Flatten for easier frontend consumption
  const leads = assignments.map((a) => ({
    assignmentId: a.id,
    assignedAt: a.assignedAt,
    assignedBy: a.assignedBy,
    assignmentNotes: a.notes,
    inquiry: {
      id: a.inquiry.id,
      leadStatus: a.inquiry.leadStatus,
      status: a.inquiry.status,
      priority: a.inquiry.priority,
      notes: a.inquiry.notes,
      source: a.inquiry.source,
      isQualified: a.inquiry.isQualified,
      createdAt: a.inquiry.createdAt,
    },
    customer: a.inquiry.user
      ? {
          name: `${a.inquiry.user.firstName || ''} ${a.inquiry.user.lastName || ''}`.trim() || 'Customer',
          email: a.inquiry.user.email,
          phone: a.inquiry.user.phone,
        }
      : null,
    property: a.inquiry.property,
    pendingFollowUps: a.inquiry.followUps,
  }));

  return NextResponse.json({ success: true, data: leads, total, page, pageSize });
}
