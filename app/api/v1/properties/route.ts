import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getProperties } from '@/lib/services/property.service';
import { requireAuth, requireRole, isAuthenticated } from '@/lib/api-auth';
import { propertyCreateSchema } from '@/lib/validations';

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
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'newest';
    const minSafety = parseFloat(searchParams.get('minSafety') || '0');
    const PUBLIC_STATUSES = ['approved', 'active'];
    let allowUnpublishedStatus = false;

    if (status && !PUBLIC_STATUSES.includes(status.trim().toLowerCase())) {
      const auth = await requireRole(req, [
        'admin',
        'lead_executive',
        'team_leader',
        'verification_executive',
        'quality_check',
        'area_manager',
        'state_head',
      ]);
      if (isAuthenticated(auth)) {
        allowUnpublishedStatus = true;
      }
    }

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
      sort,
      minSafety: Number.isFinite(minSafety) ? minSafety : 0,
      status: allowUnpublishedStatus ? status : '',
      allowUnpublishedStatus,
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

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const parsed = propertyCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const newProperty = await db.property.create({
      data: {
        ...parsed.data,
        features: parsed.data.features ? JSON.stringify(parsed.data.features) : undefined,
        ownerId: auth.user.userId,
        imageUrl: body.imageUrl || null,
        imageUrls: body.imageUrls || (body.imageUrl ? [body.imageUrl] : []),
        status: 'pending',
      },
    });

    return NextResponse.json(
      { success: true, message: 'Property created successfully and pending review.', data: newProperty },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/v1/properties]', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create property' },
      { status: 500 }
    );
  }
}
