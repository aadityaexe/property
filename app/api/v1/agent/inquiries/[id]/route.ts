import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const inquiry = await db.inquiry.findFirst({
    where: { id, agentId: auth.user.userId },
    include: {
      property: { select: { id: true, title: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
    },
  });

  if (!inquiry) {
    return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
  }

  const mappedInquiry = {
    id: inquiry.id,
    agentId: inquiry.agentId,
    clientName: `${inquiry.user?.firstName || ''} ${inquiry.user?.lastName || ''}`.trim() || inquiry.user?.email || 'Unknown Client',
    clientEmail: inquiry.user?.email || '',
    clientPhone: inquiry.user?.phone || '',
    listingId: inquiry.propertyId,
    listingTitle: inquiry.property?.title || 'Unknown Property',
    inquiryDate: inquiry.createdAt.toISOString(),
    status: inquiry.status,
    notes: inquiry.notes,
    nextFollowUp: inquiry.nextFollowUp?.toISOString() || null,
    priority: inquiry.priority,
  };

  return NextResponse.json({ success: true, data: mappedInquiry });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.inquiry.findFirst({ where: { id, agentId: auth.user.userId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
  }

  const body = await req.json();
  const { status, notes, nextFollowUp, priority } = body || {};

  const updated = await db.inquiry.update({
    where: { id },
    data: {
      status,
      notes,
      priority,
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : undefined,
    },
    include: {
      property: { select: { id: true, title: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
    },
  });

  const mappedUpdated = {
    id: updated.id,
    agentId: updated.agentId,
    clientName: `${updated.user?.firstName || ''} ${updated.user?.lastName || ''}`.trim() || updated.user?.email || 'Unknown Client',
    clientEmail: updated.user?.email || '',
    clientPhone: updated.user?.phone || '',
    listingId: updated.propertyId,
    listingTitle: updated.property?.title || 'Unknown Property',
    inquiryDate: updated.createdAt.toISOString(),
    status: updated.status,
    notes: updated.notes,
    nextFollowUp: updated.nextFollowUp?.toISOString() || null,
    priority: updated.priority,
  };

  return NextResponse.json({ success: true, data: mappedUpdated });
}
