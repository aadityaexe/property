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
  const { title, location, price, beds, baths, area, listingType, purpose, description, status, features, imageUrl, imageUrls } = body || {};

  // Agents cannot self-approve or bypass moderation status transitions
  const AGENT_ALLOWED_STATUS_TARGETS = new Set(['draft', 'sold', 'rented']);
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';
  let nextStatus: string | undefined;
  if (status !== undefined) {
    const normalizedStatus = typeof status === 'string' ? status.trim().toLowerCase() : '';
    const existingStatus = (existing.status || '').toLowerCase();
    if (!isAdmin && normalizedStatus !== existingStatus) {
      if (!AGENT_ALLOWED_STATUS_TARGETS.has(normalizedStatus)) {
        return NextResponse.json(
          { success: false, message: 'Agents cannot modify listing moderation status' },
          { status: 403 }
        );
      }
      nextStatus = normalizedStatus;
    } else if (isAdmin && normalizedStatus) {
      nextStatus = normalizedStatus;
    }
  }

  try {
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
    if (nextStatus !== undefined) data.status = nextStatus;
    if (features !== undefined) data.features = features ? JSON.stringify(features) : null;
    if (imageUrl !== undefined) data.imageUrl = imageUrl;
    if (imageUrls !== undefined) data.imageUrls = imageUrls;

    // A3: Editing price, location, title, or images of an approved/active listing requires re-review
    const wasPublished = ['approved', 'active'].includes((existing.status || '').toLowerCase());
    const criticalFieldChanged =
      (title !== undefined && title !== existing.title) ||
      (location !== undefined && location !== existing.location) ||
      (price !== undefined && parseFloat(price) !== existing.price) ||
      (imageUrl !== undefined && imageUrl !== existing.imageUrl) ||
      (imageUrls !== undefined && JSON.stringify(imageUrls) !== JSON.stringify(existing.imageUrls || []));

    if (wasPublished && criticalFieldChanged && !isAdmin && nextStatus === undefined) {
      data.status = 'pending';
      data.isVerified = false;
      data.verifiedBadge = false;
    }

    const updated = await db.property.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Failed to update listing' }, { status: 500 });
  }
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

  // Archive instead of hard delete (A3) to preserve operational & audit history
  await db.property.update({
    where: { id },
    data: { status: 'archived', isVerified: false, verifiedBadge: false },
  });
  return NextResponse.json({ success: true, message: 'Listing archived' });
}
