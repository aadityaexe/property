import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';

  const where: Record<string, unknown> = { ownerId: auth.user.userId };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [listings, total] = await Promise.all([
    db.property.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { inquiries: true }
        }
      }
    }),
    db.property.count({ where }),
  ]);

  const enrichedListings = listings.map((l) => {
    return {
      ...l,
      inquiries: l._count.inquiries,
      daysOnMarket: Math.floor((Date.now() - new Date(l.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
      commission: l.commission ?? (l.price * 0.02), // default to 2%
    };
  });

  return NextResponse.json({ success: true, data: enrichedListings, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  let title = '';
  let location = '';
  let price = 0;
  let beds = 0;
  let baths = 0;
  let area = 0;
  let listingType = '';
  let purpose = 'sale';
  let description = '';
  let features: string[] = [];
  let imageUrl = '';
  let imageUrls: string[] = [];

  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      title = (formData.get('title') as string) || '';
      location = (formData.get('location') as string) || '';
      price = parseFloat((formData.get('price') as string) || '0');
      beds = parseInt((formData.get('beds') as string) || '0', 10);
      baths = parseInt((formData.get('baths') as string) || '0', 10);
      area = parseFloat((formData.get('area') as string) || '0');
      listingType = (formData.get('listingType') as string) || '';
      purpose = (formData.get('purpose') as string) || 'sale';
      description = (formData.get('description') as string) || '';
      
      const rawFeatures = formData.get('features') as string;
      if (rawFeatures) {
        try { features = JSON.parse(rawFeatures); } catch {}
      }
      imageUrl = (formData.get('imageUrl') as string) || '';
    } else {
      const body = await req.json();
      title = body.title || '';
      location = body.location || '';
      price = parseFloat(body.price || '0');
      beds = parseInt(body.beds || '0', 10);
      baths = parseInt(body.baths || '0', 10);
      area = parseFloat(body.area || '0');
      listingType = body.listingType || '';
      purpose = body.purpose || 'sale';
      description = body.description || '';
      features = body.features || [];
      imageUrl = body.imageUrl || '';
      imageUrls = body.imageUrls || [];
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Invalid request data' }, { status: 400 });
  }

  if (!title || !location || !price || !listingType || !purpose) {
    return NextResponse.json(
      { success: false, message: 'title, location, price, listingType, and purpose are required' },
      { status: 400 }
    );
  }

  const listing = await db.property.create({
    data: {
      ownerId: auth.user.userId,
      title,
      location,
      price,
      beds,
      baths,
      area,
      listingType,
      purpose,
      description,
      features: features.length > 0 ? JSON.stringify(features) : undefined,
      imageUrl: imageUrl || undefined,
      imageUrls: Array.isArray(imageUrls) && imageUrls.length > 0 ? imageUrls : (imageUrl ? [imageUrl] : []),
      status: 'pending',
    },
  });

  return NextResponse.json({ success: true, data: listing }, { status: 201 });
}
