import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { notifyUser } from '@/lib/notifications/dispatch';

const VALID_TOUR_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'];

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return NextResponse.json({ success: false, message: 'Invalid tour booking ID' }, { status: 400 });
  }
  const booking = await db.tourBooking.findUnique({
    where: { id },
    include: {
      property: { select: { id: true, title: true, location: true, ownerId: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true } }
    }
  });

  if (!booking) {
    return NextResponse.json({ success: false, message: 'Tour booking not found' }, { status: 404 });
  }

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN' && auth.user.userId !== booking.userId && auth.user.userId !== booking.property?.ownerId) {
    return NextResponse.json({ success: false, message: 'Unauthorized access' }, { status: 403 });
  }

  return NextResponse.json({ success: true, data: booking });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return NextResponse.json({ success: false, message: 'Invalid tour booking ID' }, { status: 400 });
  }
  const booking = await db.tourBooking.findUnique({
    where: { id },
    include: {
      property: { select: { id: true, title: true, ownerId: true } },
    }
  });

  if (!booking) {
    return NextResponse.json({ success: false, message: 'Tour booking not found' }, { status: 404 });
  }

  const isBooker = auth.user.userId === booking.userId;
  const isOwner = auth.user.userId === booking.property?.ownerId;
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

  if (!isBooker && !isOwner && !isAdmin) {
    return NextResponse.json({ success: false, message: 'Unauthorized to modify tour booking' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { status, date, time, notes } = body || {};
    const normalizedStatus = typeof status === 'string' ? status.trim().toLowerCase() : undefined;

    if (status !== undefined && (!normalizedStatus || !VALID_TOUR_STATUSES.includes(normalizedStatus))) {
      return NextResponse.json(
        { success: false, message: `Invalid status. Must be one of: ${VALID_TOUR_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    if (normalizedStatus === 'confirmed' || normalizedStatus === 'completed') {
      if (!isOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: 'Only the property owner or admin can confirm or complete a tour' }, { status: 403 });
      }
    }

    const updated = await db.tourBooking.update({
      where: { id },
      data: {
        ...(normalizedStatus !== undefined ? { status: normalizedStatus } : {}),
        ...(date !== undefined ? { date } : {}),
        ...(time !== undefined ? { time } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
    });

    if (normalizedStatus && normalizedStatus !== booking.status) {
      const targetUserId = isBooker && booking.property?.ownerId ? booking.property.ownerId : booking.userId;
      notifyUser(targetUserId, 'TOUR_STATUS_CHANGED', {
        status: normalizedStatus,
      }).catch((e) => console.error('Failed dispatching TOUR_STATUS_CHANGED notification:', e));
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Error updating tour booking:', err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return NextResponse.json({ success: false, message: 'Invalid tour booking ID' }, { status: 400 });
  }
  const booking = await db.tourBooking.findUnique({
    where: { id },
    include: { property: { select: { ownerId: true } } }
  });

  if (!booking) {
    return NextResponse.json({ success: false, message: 'Tour booking not found' }, { status: 404 });
  }

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN' && auth.user.userId !== booking.userId && auth.user.userId !== booking.property?.ownerId) {
    return NextResponse.json({ success: false, message: 'Unauthorized access' }, { status: 403 });
  }

  await db.tourBooking.delete({ where: { id } });

  return NextResponse.json({ success: true, message: 'Tour booking deleted successfully' });
}
