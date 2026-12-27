import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';
import { notifyUser } from '@/lib/notifications/dispatch';

/**
 * Lead Assignment API — Admin only
 * Assigns/reassigns leads (inquiries) to agents
 */

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const inquiryId = searchParams.get('inquiryId') || '';
  const agentId = searchParams.get('agentId') || '';
  const status = searchParams.get('status') || '';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));

  const where: any = {};
  if (inquiryId) where.inquiryId = inquiryId;
  if (agentId) where.agentId = agentId;
  if (status) where.status = status;

  const [assignments, total] = await Promise.all([
    db.leadAssignment.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { assignedAt: 'desc' },
      include: {
        inquiry: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            property: { select: { id: true, title: true, location: true } },
          },
        },
        agent: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    db.leadAssignment.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: assignments, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { inquiryId, agentId, notes } = body || {};

  if (!inquiryId || !agentId) {
    return NextResponse.json(
      { success: false, message: 'inquiryId and agentId are required' },
      { status: 400 }
    );
  }

  // Verify agent exists and has agent role
  const agent = await db.user.findUnique({ where: { id: agentId } });
  if (!agent || (agent.role as string) !== 'AGENT' && (agent.role as string) !== 'agent') {
    return NextResponse.json({ success: false, message: 'Invalid agent' }, { status: 400 });
  }

  // Verify inquiry exists
  const inquiry = await db.inquiry.findUnique({
    where: { id: inquiryId },
    include: {
      user: { select: { firstName: true, lastName: true } },
      property: { select: { title: true } },
    },
  });
  if (!inquiry) {
    return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
  }

  // Perform reassignment atomically inside a transaction; dispatch side effects post-commit (I21)
  const { assignment, previousAgentId } = await db.$transaction(async (tx) => {
    const existingAssignment = await tx.leadAssignment.findFirst({
      where: { inquiryId, status: 'active' },
    });

    if (existingAssignment) {
      await tx.leadAssignment.update({
        where: { id: existingAssignment.id },
        data: { status: 'reassigned' },
      });
    }

    const created = await tx.leadAssignment.create({
      data: {
        inquiryId,
        agentId,
        assignedById: auth.user.userId,
        notes,
        status: 'active',
      },
    });

    await tx.inquiry.update({
      where: { id: inquiryId },
      data: {
        assignedAgentId: agentId,
        isConnected: true,
      },
    });

    return { assignment: created, previousAgentId: existingAssignment?.agentId ?? null };
  });

  // Post-commit notifications and audit log
  const leadName = `${inquiry.user?.firstName || ''} ${inquiry.user?.lastName || ''}`.trim() || 'Lead';
  const propertyTitle = inquiry.property?.title || 'Property';
  const agentName = `${agent.firstName || ''} ${agent.lastName || ''}`.trim();

  if (previousAgentId) {
    notifyUser(previousAgentId, 'LEAD_REASSIGNED', {
      isNewAgent: 'false',
      leadName,
      propertyTitle,
    }).catch(() => {});

    notifyUser(agentId, 'LEAD_REASSIGNED', {
      isNewAgent: 'true',
      leadName,
      propertyTitle,
    }).catch(() => {});

    await logLeadAction(auth.user.userId, 'lead.reassigned', inquiryId, {
      previousAgentId,
      newAgentId: agentId,
      agentName,
      notes,
    });
  } else {
    notifyUser(agentId, 'LEAD_ASSIGNED', {
      leadName,
      propertyTitle,
    }).catch(() => {});

    await logLeadAction(auth.user.userId, 'lead.assigned', inquiryId, {
      agentId,
      agentName,
      notes,
    });
  }

  return NextResponse.json({ success: true, data: assignment }, { status: 201 });
}
