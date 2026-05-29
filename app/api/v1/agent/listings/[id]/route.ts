import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const listing = await db.property.findFirst({
    where: { id, ownerId: auth.user.userId },
  });

  if (!listing) {
    return NextResponse.json({ success: false, message: 'Listing not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: listing });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.property.findFirst({ where: { id, ownerId: auth.user.userId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Listing not found' }, { status: 404 });
  }

  const body = await req.json();
  const { title, location, price, beds, baths, area, listingType, description, status, features, imageUrl } =
    body;

  const updated = await db.property.update({
    where: { id },
    data: {
      title,
      location,
      price: price !== undefined ? parseFloat(price) : undefined,
      beds: beds !== undefined ? parseInt(beds) : undefined,
      baths: baths !== undefined ? parseInt(baths) : undefined,
      area: area !== undefined ? parseFloat(area) : undefined,
      listingType,
      description,
      status,
      features: features ? JSON.stringify(features) : undefined,
      imageUrl: imageUrl !== undefined ? imageUrl : undefined,
    },
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.property.findFirst({ where: { id, ownerId: auth.user.userId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Listing not found' }, { status: 404 });
  }

  await db.property.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Listing deleted' });
}
