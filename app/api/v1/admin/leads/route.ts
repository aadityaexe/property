import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';

/**
 * Admin Lead Management API
 * Full CRUD for leads/inquiries — admin and team only
 */

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const status = searchParams.get('status') || '';
  const leadStatus = searchParams.get('leadStatus') || '';
  const search = searchParams.get('search') || '';
  const isQualified = searchParams.get('isQualified');
  const isConnected = searchParams.get('isConnected');
  const assignedAgentId = searchParams.get('assignedAgentId') || '';

  const where: any = { AND: [] };

  if (status) where.AND.push({ status });
  if (leadStatus) where.AND.push({ leadStatus });
  if (assignedAgentId) where.AND.push({ assignedAgentId });
  if (isQualified === 'true') where.AND.push({ isQualified: true });
  if (isQualified === 'false') where.AND.push({ isQualified: false });
  if (isConnected === 'true') where.AND.push({ isConnected: true });
  if (isConnected === 'false') where.AND.push({ isConnected: false });

  if (search) {
    where.AND.push({
      OR: [
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { phone: { contains: search, mode: 'insensitive' } } },
        { property: { title: { contains: search, mode: 'insensitive' } } },
      ],
    });
  }

  if (where.AND.length === 0) delete where.AND;

  try {
    const [inquiries, total] = await Promise.all([
      db.inquiry.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: { id: true, title: true, price: true, location: true, imageUrl: true, listingType: true },
          },
          user: {
            select: { id: true, email: true, firstName: true, lastName: true, phone: true },
          },
          leadAssignments: {
            where: { status: 'active' },
            include: {
              agent: { select: { id: true, firstName: true, lastName: true, email: true } },
            },
            take: 1,
            orderBy: { assignedAt: 'desc' },
          },
        },
      }),
      db.inquiry.count({ where }),
    ]);

    // Get stats
    const [totalLeads, newLeads, qualifiedLeads, connectedLeads] = await Promise.all([
      db.inquiry.count(),
      db.inquiry.count({ where: { leadStatus: 'new' } }),
      db.inquiry.count({ where: { isQualified: true } }),
      db.inquiry.count({ where: { isConnected: true } }),
    ]);

    return NextResponse.json({
      success: true,
      data: inquiries,
      total,
      page,
      pageSize,
      stats: { totalLeads, newLeads, qualifiedLeads, connectedLeads },
    });
  } catch (error: any) {
    console.error('Error fetching admin leads:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { id, leadStatus, status, priority, isQualified, isConnected, notes, source } = body;

  if (!id) {
    return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
  }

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

  // Audit log
  await logLeadAction(auth.user.userId, 'lead.status_changed', id, {
    changes: data,
    previousLeadStatus: existing.leadStatus,
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { id } = body;

  if (!id) {
    return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
  }

  try {
    // Delete related records first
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
