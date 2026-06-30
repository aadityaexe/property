import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const status = searchParams.get('status') || '';

  const where: Record<string, unknown> = { ownerId: auth.user.userId };
  if (status) where.status = status;

  const [properties, total] = await Promise.all([
    db.property.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    db.property.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: properties, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { title, location, price, beds, baths, area, listingType, purpose, description, features, imageUrl, imageUrls } = body || {};

  if (!title || !location || !price || !listingType || !purpose) {
    return NextResponse.json(
      { success: false, message: 'title, location, price, listingType, and purpose are required' },
      { status: 400 }
    );
  }

  const property = await db.property.create({
    data: {
      ownerId: auth.user.userId,
      title,
      location,
      price: parseFloat(price),
      beds: parseInt(beds) || 0,
      baths: parseInt(baths) || 0,
      area: parseFloat(area) || 0,
      listingType,
      purpose,
      description,
      features: features ? JSON.stringify(features) : undefined,
      imageUrl: imageUrl ?? undefined,
      imageUrls: Array.isArray(imageUrls) ? imageUrls : [],
      status: 'pending_verification',
    },
  });

  return NextResponse.json({ success: true, data: property }, { status: 201 });
}
