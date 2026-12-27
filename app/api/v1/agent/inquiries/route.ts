import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';

  const where: Record<string, unknown> = { agentId: auth.user.userId };
  if (status) where.status = status;
  if (priority) where.priority = priority;

  const [inquiries, total] = await Promise.all([
    db.inquiry.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, location: true, price: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
      },
    }),
    db.inquiry.count({ where }),
  ]);

  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

  const mappedInquiries = inquiries.map((inq) => {
    let clientName = `${inq.user?.firstName || ''} ${inq.user?.lastName || ''}`.trim();
    if (!clientName) clientName = inq.user?.email || 'Unknown Client';

    return {
      id: inq.id,
      agentId: inq.agentId,
      clientName,
      clientEmail: inq.user?.email || '',
      clientPhone: inq.user?.phone || '',
      listingId: inq.propertyId,
      listingTitle: inq.property?.title || 'Unknown Property',
      inquiryDate: inq.createdAt.toISOString(),
      status: inq.status,
      notes: inq.notes,
      nextFollowUp: inq.nextFollowUp?.toISOString() || null,
      priority: inq.priority,
    };
  });

  return NextResponse.json({ success: true, data: mappedInquiries, total, page, pageSize });
}
