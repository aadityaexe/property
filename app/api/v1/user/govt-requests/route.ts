import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth } from '@/lib/api-auth';
import { logAction } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if ('status' in auth) return auth as NextResponse;

  const requests = await db.govtServiceRequest.findMany({
    where: { userId: auth.user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      property: { select: { id: true, title: true, location: true } },
      assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
    }
  });

  return NextResponse.json({ success: true, data: requests });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if ('status' in auth) return auth as NextResponse;

  try {
    const body = await req.json();
    const { serviceType, propertyId, notes } = body || {};

    if (!serviceType) {
      return NextResponse.json({ success: false, message: 'serviceType is required' }, { status: 400 });
    }

    const data: any = {
      userId: auth.user.userId,
      serviceType,
      notes: notes || null,
      status: 'pending',
      metadata: body.metadata ? JSON.stringify(body.metadata) : null
    };

    if (propertyId) {
      data.propertyId = propertyId;
    }

    const newReq = await db.govtServiceRequest.create({
      data
    });

    await logAction({ userId: auth.user.userId, action: 'govt_request.created', entityType: 'govtRequest', entityId: newReq.id, details: { serviceType } });

    return NextResponse.json({ success: true, data: newReq });
  } catch (err: any) {
    console.error("GovtServiceRequest creation error:", err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
