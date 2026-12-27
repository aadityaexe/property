import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logPropertyAction } from '@/lib/audit';
import { notifyUser } from '@/lib/notifications/dispatch';
import { evaluateSavedSearches } from '@/lib/services/saved-search-matcher';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';
  const type = searchParams.get('type') || '';
  const location = searchParams.get('location') || '';

  const where: Record<string, unknown> = {};
  if (status && status !== 'all') {
    if (status.includes(',')) {
      where.status = { in: status.split(',') };
    } else {
      where.status = status;
    }
  }
  if (type && type !== 'all') where.listingType = type;
  if (location && location !== 'all') where.location = { contains: location, mode: 'insensitive' };
  
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [properties, total] = await Promise.all([
    db.property.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        surveyTasks: { select: { id: true, status: true, surveyorId: true } },
        documents: { select: { id: true, title: true, url: true, type: true, status: true, createdAt: true } },
        notes: { select: { id: true, content: true, createdAt: true, author: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } },
      },
    }),
    db.property.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: properties, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { title, location, price, beds, baths, area, listingType, purpose, description, features, imageUrl, imageUrls, ownerId } = body || {};

  if (!title || !location || !price || !listingType || !purpose) {
    return NextResponse.json(
      { success: false, message: 'title, location, price, listingType, and purpose are required' },
      { status: 400 }
    );
  }

  const property = await db.property.create({
    data: {
      ownerId: ownerId || auth.user.userId,
      title,
      location,
      price: parseFloat(price),
      beds: parseInt(beds) || 0,
      baths: parseInt(baths) || 0,
      area: parseFloat(area) || 0,
      listingType,
      purpose,
      description: description || '',
      features: features ? JSON.stringify(features) : undefined,
      imageUrl: imageUrl || undefined,
      imageUrls: Array.isArray(imageUrls) && imageUrls.length > 0 ? imageUrls : (imageUrl ? [imageUrl] : []),
      status: 'approved', // Admin-created properties are instantly approved
    },
    include: {
      owner: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  await logPropertyAction(auth.user.userId, 'property.approved', property.id, { createdByAdmin: true });
  evaluateSavedSearches(property.id).catch((err) => console.error('Saved search evaluation failed:', err));

  return NextResponse.json({ success: true, data: property }, { status: 201 });
}

export async function PUT(
  req: NextRequest,
  // Route handler for /api/v1/admin/properties — bulk/single status update + field edits
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { id, status, title, location, price, beds, baths, area, listingType, purpose, description, imageUrl, ownerId } = body || {};

  if (!id) {
    return NextResponse.json({ success: false, message: 'Property ID is required' }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (status !== undefined) data.status = status;
  if (title !== undefined) data.title = title;
  if (location !== undefined) data.location = location;
  if (price !== undefined) data.price = parseFloat(price);
  if (beds !== undefined) data.beds = parseInt(beds);
  if (baths !== undefined) data.baths = parseInt(baths);
  if (area !== undefined) data.area = parseFloat(area);
  if (listingType !== undefined) data.listingType = listingType;
  if (purpose !== undefined) data.purpose = purpose;
  if (description !== undefined) data.description = description;
  if (imageUrl !== undefined) data.imageUrl = imageUrl;
  if (ownerId !== undefined) data.ownerId = ownerId;

  const updated = await db.property.update({
    where: { id },
    data,
    include: {
      owner: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  if (status === 'active' || status === 'approved') {
    await logPropertyAction(auth.user.userId, 'property.approved', id);
    // Notify the property owner (in-app + email)
    if (updated.owner?.id && updated.title) {
      await notifyUser(updated.owner.id, 'PROPERTY_VERIFIED', {
        propertyTitle: updated.title,
        propertyId: id,
      });
    }
    // Evaluate saved searches for matches against newly active property
    evaluateSavedSearches(id).catch((err) => console.error('Saved search evaluation failed:', err));
  } else if (status === 'rejected') {
    await logPropertyAction(auth.user.userId, 'property.rejected', id, { newStatus: status });
    // Notify the property owner (in-app + email)
    if (updated.owner?.id && updated.title) {
      await notifyUser(updated.owner.id, 'PROPERTY_REJECTED', {
        propertyTitle: updated.title,
        propertyId: id,
        reason: (body.rejectionReason as string) || '',
      });
    }
  } else if (status === 'draft') {
    await logPropertyAction(auth.user.userId, 'property.rejected', id, { newStatus: status });
  }

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { id } = body || {};

  if (!id) {
    return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
  }

  // Archive instead of non-atomic destructive delete (A3) to preserve operational & audit history
  const existing = await db.property.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  await db.property.update({
    where: { id },
    data: { status: 'archived', isVerified: false, verifiedBadge: false },
  });

  await logPropertyAction(auth.user.userId, 'property.archived', id);

  return NextResponse.json({ success: true, message: 'Property archived' });
}
