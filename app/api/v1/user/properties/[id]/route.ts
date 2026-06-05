import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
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
  const { title, location, price, beds, baths, area, listingType, description, status, features, imageUrl, imageUrls } =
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
      imageUrls: Array.isArray(imageUrls) ? imageUrls : undefined,
    },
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
    // MongoDB doesn't support cascade deletes — manually delete all related records first
    await Promise.all([
      db.inquiry.deleteMany({ where: { propertyId: id } }),
      db.document.deleteMany({ where: { propertyId: id } }),
      db.commissionRecord.deleteMany({ where: { propertyId: id } }),
      db.tourBooking.deleteMany({ where: { propertyId: id } }),
      db.govtServiceRequest.deleteMany({ where: { propertyId: id } }),
      db.surveyTask.deleteMany({ where: { propertyId: id } }),
    ]);
    await db.property.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Property deleted' });
  } catch (err: any) {
    console.error('Error deleting property:', err);
    return NextResponse.json({ success: false, message: err?.message || 'Failed to delete property' }, { status: 500 });
  }
}
