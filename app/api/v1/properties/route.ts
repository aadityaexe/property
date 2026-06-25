import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getProperties } from '@/lib/services/property.service';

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

    const result = await getProperties({
      page,
      pageSize,
      search,
      type,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      beds,
      baths,
      location,
      purpose,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('[GET /api/v1/properties]', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}
