import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { z } from 'zod';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const user = await db.user.findUnique({
    where: { id: auth.user.userId },
    select: { savedPropertyIds: true },
  });

  const ids = user?.savedPropertyIds ?? [];
  const properties = ids.length
    ? await db.property.findMany({
        where: { id: { in: ids } },
        select: {
          id: true, title: true, location: true, price: true,
          beds: true, baths: true, area: true, listingType: true, imageUrl: true, status: true,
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
    propertyId: z.string().min(1, 'propertyId is required')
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

  const user = await db.user.findUnique({
    where: { id: auth.user.userId },
    select: { savedPropertyIds: true },
  });

  const currentSaved = user?.savedPropertyIds ?? [];
  if (!currentSaved.includes(propertyId)) {
    await db.user.update({
      where: { id: auth.user.userId },
      data: { savedPropertyIds: { set: [...currentSaved, propertyId] } },
    });
  }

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

  const user = await db.user.findUnique({
    where: { id: auth.user.userId },
    select: { savedPropertyIds: true },
  });

  await db.user.update({
    where: { id: auth.user.userId },
    data: { savedPropertyIds: { set: (user?.savedPropertyIds ?? []).filter((id) => id !== propertyId) } },
  });

  return NextResponse.json({ success: true, message: 'Property removed from favorites' });
}
