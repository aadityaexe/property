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
        select: { amount: true, status: true, paymentDate: true, createdAt: true },
      }),
    ]);

  const totalEarned = commissions
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  // Compute real monthly revenue for the current calendar month in Asia/Kolkata (A11)
  const monthFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit' });
  const currentMonthKey = monthFormatter.format(new Date()).slice(0, 7);
  const monthlyRevenue = commissions
    .filter((c) => c.status === 'paid')
    .filter((c) => {
      const refDate = c.paymentDate || c.createdAt;
      return refDate ? monthFormatter.format(new Date(refDate)).slice(0, 7) === currentMonthKey : false;
    })
    .reduce((sum, c) => sum + c.amount, 0);

  const pendingCommission = commissions
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  const conversionRate = totalInquiries > 0 ? parseFloat(((closedInquiries / totalInquiries) * 100).toFixed(1)) : 0;

  return NextResponse.json({
    success: true,
    data: {
      totalRevenue: totalEarned,
      monthlyRevenue,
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
