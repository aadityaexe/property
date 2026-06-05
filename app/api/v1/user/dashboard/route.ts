import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const userId = auth.user.userId;

  const [properties, sentInquiriesCount, savedUser, incomingInquiriesCount, pendingIncomingCount] = await Promise.all([
    db.property.findMany({
      where: { ownerId: userId },
      select: { id: true, status: true, price: true },
    }),
    db.inquiry.count({ where: { userId } }), // inquiries I sent as buyer
    db.user.findUnique({
      where: { id: userId },
      select: { savedPropertyIds: true },
    }),
    db.inquiry.count({ where: { property: { ownerId: userId } } }), // inquiries on my listings
    db.inquiry.count({ where: { property: { ownerId: userId }, status: 'new' } }), // unread/pending
  ]);

  const activeProperties = properties.filter((p) => p.status === 'approved');
  const totalListingValue = activeProperties.reduce((sum, p) => sum + (p.price ?? 0), 0);

  return NextResponse.json({
    success: true,
    data: {
      // Seller stats
      totalProperties: properties.length,
      activeProperties: activeProperties.length,
      soldProperties: properties.filter((p) => p.status === 'sold').length,
      pendingProperties: properties.filter((p) => ['pending_verification', 'surveyor_assigned', 'verification_in_progress', 'verification_submitted', 'admin_review'].includes(p.status)).length,
      totalListingValue,
      incomingInquiries: incomingInquiriesCount,
      pendingInquiries: pendingIncomingCount,
      // Buyer stats
      sentInquiries: sentInquiriesCount,
      savedProperties: savedUser?.savedPropertyIds.length || 0,
    },
  });
}
