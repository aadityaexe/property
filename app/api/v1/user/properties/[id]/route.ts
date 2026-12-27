import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { z } from 'zod';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const property = await db.property.findFirst({
    where: { id, ownerId: auth.user.userId },
    include: { inquiries: { orderBy: { createdAt: 'desc' }, take: 5 } },
  });

  if (!property) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: property });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.property.findFirst({ where: { id, ownerId: auth.user.userId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  const body = await req.json();

  const propertyUpdateSchema = z.object({
    title: z.string().optional(),
    location: z.string().optional(),
    price: z.preprocess((val) => Number(val), z.number()).optional(),
    beds: z.preprocess((val) => Number(val), z.number()).optional(),
    baths: z.preprocess((val) => Number(val), z.number()).optional(),
    area: z.preprocess((val) => Number(val), z.number()).optional(),
    listingType: z.string().optional(),
    purpose: z.string().optional(),
    description: z.string().optional(),
    features: z.array(z.string()).optional(),
    imageUrl: z.string().optional(),
    imageUrls: z.array(z.string()).optional(),
  });

  const parsed = propertyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.errors[0].message },
      { status: 400 }
    );
  }

  // Owners cannot directly modify moderation/approval status
  if (body?.status !== undefined && (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    const requestedStatus = typeof body.status === 'string' ? body.status.trim().toLowerCase() : '';
    if (requestedStatus !== (existing.status || '').toLowerCase()) {
      return NextResponse.json(
        { success: false, message: 'Owners cannot modify property moderation status' },
        { status: 403 }
      );
    }
  }

  const { title, location, price, beds, baths, area, listingType, purpose, description, features, imageUrl, imageUrls } = parsed.data;

  const data: any = {};
  if (title !== undefined) data.title = title;
  if (location !== undefined) data.location = location;
  if (price !== undefined) data.price = price;
  if (beds !== undefined) data.beds = beds;
  if (baths !== undefined) data.baths = baths;
  if (area !== undefined) data.area = area;
  if (listingType !== undefined) data.listingType = listingType;
  if (purpose !== undefined) data.purpose = purpose;
  if (description !== undefined) data.description = description;
  if (features !== undefined) data.features = features ? JSON.stringify(features) : null;
  if (imageUrl !== undefined) data.imageUrl = imageUrl;
  if (imageUrls !== undefined) data.imageUrls = imageUrls;

  // A3: Editing price, location, title, or images of an approved/active listing requires re-review
  const wasPublished = ['approved', 'active'].includes((existing.status || '').toLowerCase());
  const criticalFieldChanged =
    (title !== undefined && title !== existing.title) ||
    (location !== undefined && location !== existing.location) ||
    (price !== undefined && price !== existing.price) ||
    (imageUrl !== undefined && imageUrl !== existing.imageUrl) ||
    (imageUrls !== undefined && JSON.stringify(imageUrls) !== JSON.stringify(existing.imageUrls || []));

  if (wasPublished && criticalFieldChanged && (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    data.status = 'pending';
    data.isVerified = false;
    data.verifiedBadge = false;
  }

  const updated = await db.property.update({
    where: { id },
    data,
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.property.findFirst({ where: { id, ownerId: auth.user.userId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  try {
    // Archive instead of destructive hard delete (A3) to preserve operational & audit history
    await db.property.update({
      where: { id },
      data: { status: 'archived', isVerified: false, verifiedBadge: false },
    });
    return NextResponse.json({ success: true, message: 'Property archived' });
  } catch (err: any) {
    console.error('Error archiving property:', err);
    return NextResponse.json({ success: false, message: err?.message || 'Failed to archive property' }, { status: 500 });
  }
}
