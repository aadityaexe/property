import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const agentId = auth.user.userId;

  const [totalListings, activeListings, pendingListings, totalInquiries, closedInquiries, activeInquiries, commissions] =
    await Promise.all([
      db.property.count({ where: { ownerId: agentId } }),
      db.property.count({ where: { ownerId: agentId, status: 'approved' } }),
      db.property.count({ where: { ownerId: agentId, status: { in: ['pending_verification', 'surveyor_assigned', 'verification_in_progress', 'verification_submitted', 'admin_review'] } } }),
      db.inquiry.count({ where: { agentId } }),
      db.inquiry.count({ where: { agentId, status: 'closed' } }),
      db.inquiry.count({ where: { agentId, status: { notIn: ['closed', 'rejected'] } } }),
      db.commissionRecord.findMany({
        where: { agentId },
        select: { amount: true, status: true },
      }),
    ]);

  const totalEarned = commissions
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + c.amount, 0);
  const pendingCommission = commissions
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  const conversionRate = totalInquiries > 0 ? parseFloat(((closedInquiries / totalInquiries) * 100).toFixed(1)) : 0;

  return NextResponse.json({
    success: true,
    data: {
      totalRevenue: totalEarned,
      monthlyRevenue: totalEarned * 0.15,
      commissionEarned: totalEarned,
      pendingCommission,
      conversions: closedInquiries,
      conversionRate,
      activeListings,
      pendingListings,
      clientsSatisfactionScore: 0,
      totalLeads: totalInquiries,
      dealsInProgress: activeInquiries,
      dealsClosed: closedInquiries,
    },
  });
}
