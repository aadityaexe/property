import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

// Fetch catalogue of government services available from DB
async function getServiceCatalogue() {
  return await db.govtService.findMany({
    orderBy: { createdAt: 'desc' }
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const listServices = searchParams.get('catalogue') === 'true';

  if (listServices) {
    const catalogue = await getServiceCatalogue();
    return NextResponse.json({ success: true, data: catalogue });
  }

  // Return user's service requests
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const status = searchParams.get('status') || '';

  const where: Record<string, unknown> = { userId: auth.user.userId };
  if (status) where.status = status;

  const [requests, total] = await Promise.all([
    db.govtServiceRequest.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, location: true } },
      },
    }),
    db.govtServiceRequest.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: requests, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { serviceType, propertyId, notes, metadata, propertyAddress } = body || {};

  if (!serviceType) {
    return NextResponse.json({ success: false, message: 'serviceType is required' }, { status: 400 });
  }

  // Validate if it is a valid 24-char ObjectId to prevent Prisma crashes
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(serviceType);
  const service = isValidObjectId
    ? await db.govtService.findUnique({ where: { id: serviceType } })
    : null;

  const request = await db.govtServiceRequest.create({
    data: {
      userId: auth.user.userId,
      serviceType: service?.name || serviceType,
      propertyId: propertyId || undefined,
      notes: notes || propertyAddress || undefined,
      fee: service ? service.fee : undefined,
      status: 'pending',
      metadata: metadata ? JSON.stringify(metadata) : undefined,
    },
  });

  return NextResponse.json({ success: true, data: request }, { status: 201 });
}
