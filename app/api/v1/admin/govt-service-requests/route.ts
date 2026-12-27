import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { notifyUser } from '@/lib/notifications/dispatch';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';

    const where: any = {};
    if (status !== 'all') {
      where.status = status;
    }
    if (search) {
      // Search by user email or service type
      where.OR = [
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { serviceType: { contains: search, mode: 'insensitive' } },
      ];
    }

    const requests = await db.govtServiceRequest.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        property: { select: { id: true, title: true, location: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({ success: true, data: requests });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, status, notes } = body || {};
    
    // Check if status actually changed
    const oldRequest = await db.govtServiceRequest.findUnique({ where: { id } });
    if (!oldRequest) {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }

    const request = await db.govtServiceRequest.update({
      where: { id },
      data: { status, notes }
    });

    if (oldRequest.status !== status && request.userId) {
      notifyUser(request.userId, 'GOVT_REQUEST_STATUS_CHANGED', {
        serviceType: request.serviceType,
        status: String(status),
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, data: request });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { id } = (await req.json()) || {};
    await db.govtServiceRequest.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
