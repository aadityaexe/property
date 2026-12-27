import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));

  // type=incoming  → inquiries from buyers on my properties (seller view)
  // type=outgoing  → inquiries I sent (buyer view, default)
  const type = searchParams.get('type') || 'outgoing';

  const where =
    type === 'incoming'
      ? { property: { ownerId: auth.user.userId } }
      : { userId: auth.user.userId };

  const include =
    type === 'incoming'
      ? {
          property: { select: { id: true, title: true, location: true, price: true, imageUrl: true } },
          user: { select: { id: true, firstName: true, lastName: true } },
        }
      : {
          property: { select: { id: true, title: true, location: true, price: true, imageUrl: true } },
        };

  const [inquiries, total] = await Promise.all([
    db.inquiry.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include,
    }),
    db.inquiry.count({ where }),
  ]);

  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';
  let returnedInquiries: any[] = inquiries;
  
  if (type === 'incoming' && !isAdmin) {
    // ─── STRICT PRIVACY: Property owners only see lead name + inquiry date ───
    // No phone, email, status, notes, agent info, follow-up, or CRM data
    returnedInquiries = inquiries.map(inq => {
      const firstName = (inq as any).user?.firstName || 'Interested';
      const lastName = (inq as any).user?.lastName || 'Buyer';
      return {
        id: inq.id,
        propertyId: inq.propertyId,
        property: (inq as any).property,
        createdAt: inq.createdAt,
        // Only show lead name — no contact details
        user: {
          firstName,
          lastName,
        },
        // Everything else is stripped — not returned at all
      };
    });
  }

  // For incoming inquiries, also compute totalInterestedCount per property
  let interestedCounts: Record<string, number> = {};
  if (type === 'incoming' && !isAdmin) {
    // Group inquiries by property to get total interested count
    const allIncoming = await db.inquiry.groupBy({
      by: ['propertyId'],
      where: { property: { ownerId: auth.user.userId } },
      _count: { id: true },
    });
    for (const g of allIncoming) {
      interestedCounts[g.propertyId] = g._count.id;
    }
  }

  return NextResponse.json({
    success: true,
    data: returnedInquiries,
    total,
    page,
    pageSize,
    ...(type === 'incoming' && !isAdmin ? { interestedCounts } : {}),
  });
}

export async function POST(req: NextRequest) {
  const rl = await rateLimit(req, 15, 15 * 60 * 1000, 'inquiries-post');
  if (!rl.success) {
    return NextResponse.json(
      { success: false, message: 'Too many inquiries submitted. Please try again later.' },
      { status: 429, headers: rl.headers }
    );
  }

  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { propertyId, notes } = body || {};

  if (!propertyId) {
    return NextResponse.json({ success: false, message: 'propertyId is required' }, { status: 400 });
  }

  const property = await db.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  const inquiry = await db.inquiry.create({
    data: {
      propertyId,
      userId: auth.user.userId,
      agentId: property.ownerId,
      notes,
      status: 'new',
      leadStatus: 'new',
      source: 'website',
      priority: 'medium',
    },
  });

  await db.notification.create({
    data: {
      userId: property.ownerId,
      title: 'New Property Inquiry',
      message: `You have received a new inquiry on your property "${property.title}".`,
      type: 'info',
      link: '/dashboard/user?tab=incoming-inquiries'
    }
  });
  return NextResponse.json({ success: true, data: inquiry }, { status: 201 });
}
