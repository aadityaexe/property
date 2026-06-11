import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '12')));
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const minPrice = parseFloat(searchParams.get('minPrice') || '0');
    const maxPrice = parseFloat(searchParams.get('maxPrice') || '0');
    const minArea = parseFloat(searchParams.get('minArea') || '0');
    const maxArea = parseFloat(searchParams.get('maxArea') || '0');
    const beds = parseInt(searchParams.get('beds') || '0');
    const baths = parseInt(searchParams.get('baths') || '0');
    const location = searchParams.get('location') || '';
    const purpose = searchParams.get('purpose') || '';

    const where: any = { status: 'approved' };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (type) where.listingType = type;
    if (purpose) where.purpose = purpose;
    if (location) where.location = { contains: location, mode: 'insensitive' };
    
    if (minPrice > 0 || maxPrice > 0) {
      where.price = {};
      if (minPrice > 0) (where.price as any).gte = minPrice;
      if (maxPrice > 0) (where.price as any).lte = maxPrice;
    }
    
    if (minArea > 0 || maxArea > 0) {
      where.area = {};
      if (minArea > 0) (where.area as any).gte = minArea;
      if (maxArea > 0) (where.area as any).lte = maxArea;
    }

    if (beds > 0) where.beds = { gte: beds };
    if (baths > 0) where.baths = { gte: baths };

    const [properties, total] = await Promise.all([
      db.property.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          location: true,
          price: true,
          status: true,
          beds: true,
          baths: true,
          area: true,
          listingType: true,
          purpose: true,
          imageUrl: true,
          imageUrls: true,
          isVerified: true,
          createdAt: true,
        },
      }),
      db.property.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: properties,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('[GET /api/v1/properties]', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}
