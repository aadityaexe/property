import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const status = searchParams.get('status') || '';

  const where: any = {};
  if (status) {
    where.status = status;
  }

  try {
    const [tours, total] = await Promise.all([
      db.tourBooking.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              price: true,
              location: true,
              imageUrl: true,
            },
          },
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      }),
      db.tourBooking.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: tours,
      total,
      page,
      pageSize,
    });
  } catch (error: any) {
    console.error('Error fetching admin tours:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { id, status } = body || {};

    if (!id || !status) {
      return NextResponse.json({ success: false, message: 'ID and status are required' }, { status: 400 });
    }

    const updatedTour = await db.tourBooking.update({
      where: { id },
      data: { status },
    });

    // Also send a notification to the user about their tour booking status update
    try {
      await db.notification.create({
        data: {
          userId: updatedTour.userId,
          title: `Tour Booking Updated`,
          message: `Your tour booking has been marked as ${status}.`,
        },
      });
    } catch (notifErr) {
      console.error('Failed to create notification for tour update:', notifErr);
    }

    return NextResponse.json({ success: true, data: updatedTour });
  } catch (error: any) {
    console.error('Error updating admin tour:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
