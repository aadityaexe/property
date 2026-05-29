import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const [
    totalUsers,
    activeListings,
    pendingProperties,
    totalDocuments,
    pendingDocuments,
    commissions,
    totalInquiries,
    newInquiries,
    totalTours,
    pendingTours,
  ] = await Promise.all([
    db.user.count(),
    db.property.count({ where: { status: 'active' } }),
    db.property.count({ where: { status: 'pending' } }),
    db.document.count(),
    db.document.count({ where: { status: 'pending' } }),
    db.commissionRecord.findMany({ select: { amount: true, status: true } }),
    db.inquiry.count(),
    db.inquiry.count({ where: { status: 'new' } }),
    db.tourBooking.count(),
    db.tourBooking.count({ where: { status: 'pending' } }),
  ]);

  const pendingCommissions = commissions
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  return NextResponse.json({
    success: true,
    data: {
      totalUsers,
      activeListings,
      pendingProperties,
      totalDocuments,
      pendingDocuments,
      pendingCommissions,
      totalInquiries,
      newInquiries,
      totalTours,
      pendingTours,
    },
  });
}
