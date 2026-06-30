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
  const { title, location, price, beds, baths, area, listingType, purpose, description, status, features, imageUrl, imageUrls } = body || {};

  const data: any = {};
  if (title) data.title = title;
  if (location) data.location = location;
  if (price !== undefined) data.price = parseFloat(price);
  if (beds !== undefined) data.beds = parseInt(beds);
  if (baths !== undefined) data.baths = parseInt(baths);
  if (area !== undefined) data.area = parseFloat(area);
  if (listingType) data.listingType = listingType;
  if (purpose) data.purpose = purpose;
  if (description !== undefined) data.description = description;
  if (status) data.status = status;
  if (features !== undefined) data.features = features ? JSON.stringify(features) : null;
  if (imageUrl !== undefined) data.imageUrl = imageUrl;
  if (imageUrls !== undefined) data.imageUrls = imageUrls;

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
