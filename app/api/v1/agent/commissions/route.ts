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

  const where: Record<string, unknown> = { agentId: auth.user.userId };
  if (status) where.status = status;

  const [commissions, total] = await Promise.all([
    db.commissionRecord.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, location: true, price: true, soldDate: true } },
      },
    }),
    db.commissionRecord.count({ where }),
  ]);

  const totalAmount = commissions.reduce((sum, c) => sum + c.amount, 0);

  const mappedCommissions = commissions.map((c) => {
    return {
      id: c.id,
      agentId: c.agentId,
      listingId: c.propertyId,
      listingTitle: c.property?.title || 'Unknown Property',
      amount: c.amount,
      commissionRate: c.rate,
      status: c.status,
      soldDate: (c.property?.soldDate || c.createdAt).toISOString(),
      paymentDate: c.paymentDate?.toISOString() || null,
      remarks: c.remarks,
    };
  });

  return NextResponse.json({ success: true, data: mappedCommissions, total, page, pageSize, totalAmount });
}
