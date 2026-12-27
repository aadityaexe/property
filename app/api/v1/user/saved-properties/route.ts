import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { z } from 'zod';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const rows = await db.savedProperty.findMany({
    where: { userId: auth.user.userId },
    orderBy: { createdAt: 'desc' },
    select: { propertyId: true },
  });

  const ids = rows.map((r) => r.propertyId);
  const properties = ids.length
    ? await db.property.findMany({
        where: { id: { in: ids }, status: { in: ['approved', 'active'] } },
        select: {
          id: true,
          title: true,
          location: true,
          price: true,
          beds: true,
          baths: true,
          area: true,
          listingType: true,
          imageUrl: true,
          status: true,
        },
      })
    : [];

  return NextResponse.json({ success: true, data: properties });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const savePropertySchema = z.object({
    propertyId: z.string().min(1, 'propertyId is required'),
  });

  const parsed = savePropertySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: parsed.error.errors[0].message }, { status: 400 });
  }

  const { propertyId } = parsed.data;

  const property = await db.property.findFirst({
    where: { id: propertyId, status: { in: ['approved', 'active'] } },
    select: { id: true },
  });
  if (!property) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  // Atomic idempotent upsert on unique (userId, propertyId) prevents concurrent lost updates (I32)
  await db.savedProperty.upsert({
    where: { userId_propertyId: { userId: auth.user.userId, propertyId } },
    create: { userId: auth.user.userId, propertyId },
    update: {},
  });

  return NextResponse.json({ success: true, message: 'Property saved to favorites' });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get('propertyId');

  if (!propertyId) {
    return NextResponse.json({ success: false, message: 'propertyId is required' }, { status: 400 });
  }

  await db.savedProperty.deleteMany({
    where: { userId: auth.user.userId, propertyId },
  });

  return NextResponse.json({ success: true, message: 'Property removed from favorites' });
}
