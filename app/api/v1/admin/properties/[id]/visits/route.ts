import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { logPropertyAction } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id: propertyId } = await params;

  try {
    const { date, time } = (await req.json()) || {};

    if (!date || !time) {
      return NextResponse.json({ success: false, message: 'Date and time are required' }, { status: 400 });
    }

    const visit = await db.tourBooking.create({
      data: {
        date,
        time,
        status: 'confirmed', // Admin scheduled, auto confirmed
        propertyId,
        userId: auth.user.userId,
      }
    });

    await logPropertyAction(auth.user.userId, 'property.visit_scheduled', propertyId, { visitId: visit.id });

    return NextResponse.json({ success: true, data: visit });
  } catch (error: any) {
    console.error('Visit schedule error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
