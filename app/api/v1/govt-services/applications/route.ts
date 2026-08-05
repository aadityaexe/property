import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { z } from 'zod';

const applicationSchema = z.object({
  govtServiceId: z.string().optional(),
  serviceType: z.string().optional(),
  propertyRef: z.string().optional(),
  propertyId: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

// GET /api/v1/govt-services/applications — list logged-in user's govt service requests
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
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

// POST /api/v1/govt-services/applications — submit a new govt service request
export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const parsed = applicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { govtServiceId, serviceType, propertyRef, propertyId, notes } = parsed.data;

    // Resolve service name & fee from the catalogue if govtServiceId is provided
    let resolvedServiceType = serviceType || 'General Service';
    let resolvedFee: number | undefined;

    if (govtServiceId) {
      const isValidId = /^[0-9a-fA-F]{24}$/.test(govtServiceId);
      if (isValidId) {
        const service = await db.govtService.findUnique({ where: { id: govtServiceId } });
        if (service) {
          resolvedServiceType = service.name;
          resolvedFee = service.fee;
        }
      }
    }

    if (!resolvedServiceType) {
      return NextResponse.json(
        { success: false, message: 'serviceType or govtServiceId is required' },
        { status: 400 }
      );
    }

    const request = await db.govtServiceRequest.create({
      data: {
        userId: auth.user.userId,
        serviceType: resolvedServiceType,
        propertyId: propertyId || undefined,
        notes: notes || propertyRef || undefined,
        fee: resolvedFee,
        status: 'pending',
      },
    });

    return NextResponse.json({ success: true, data: request }, { status: 201 });
  } catch (err: any) {
    console.error('Error creating govt service request:', err);
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to submit application' },
      { status: 500 }
    );
  }
}
