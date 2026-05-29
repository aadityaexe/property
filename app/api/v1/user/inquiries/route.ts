import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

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
          user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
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

  return NextResponse.json({ success: true, data: inquiries, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { propertyId, notes } = body;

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
      priority: 'medium',
    },
  });

  return NextResponse.json({ success: true, data: inquiry }, { status: 201 });
}
