import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { z } from 'zod';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { notifyUser } from '@/lib/notifications/dispatch';
import { rateLimit } from '@/lib/rate-limit';
import { parseIstDateTime } from '@/lib/datetime-ist';

export async function POST(req: NextRequest) {
  const rl = await rateLimit(req, 15, 15 * 60 * 1000, 'tours-post');
  if (!rl.success) {
    return NextResponse.json(
      { success: false, message: 'Too many tour booking requests. Please try again later.' },
      { status: 429, headers: rl.headers }
    );
  }

  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'renter', 'agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const tourBookingSchema = z.object({
      propertyId: z.string().min(1, 'propertyId is required'),
      date: z.string().min(1, 'date is required'),
      time: z.string().min(1, 'time is required'),
      notes: z.string().optional()
    });

    const parsed = tourBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { propertyId, date, time, notes } = parsed.data;

    // Validate tour date/time in Asia/Kolkata (+05:30) and reject past slots (I33 / A6)
    const scheduledAt = parseIstDateTime(date, time);
    if (!scheduledAt) {
      return NextResponse.json(
        { success: false, message: 'Invalid date or time format. Use YYYY-MM-DD and HH:mm (Asia/Kolkata).' },
        { status: 400 }
      );
    }
    if (scheduledAt.getTime() < Date.now() - 60_000) {
      return NextResponse.json(
        { success: false, message: 'Tour date and time must be in the future (Asia/Kolkata).' },
        { status: 400 }
      );
    }

    // Verify property exists and is publicly bookable BEFORE creating booking (I33)
    const property = await db.property.findFirst({
      where: { id: propertyId, status: { in: ['approved', 'active'] } },
      select: { id: true, title: true, ownerId: true },
    });
    if (!property) {
      return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
    }

    const booking = await db.tourBooking.create({
      data: {
        userId: auth.user.userId,
        propertyId,
        date,
        time,
        notes,
        status: 'pending',
      },
    });

    const propertyTitle = property.title || 'Property';

    notifyUser(auth.user.userId, 'TOUR_BOOKED', {
      propertyTitle,
      date,
      time,
    }).catch(() => {}); // fire-and-forget

    // Also notify the property owner if different from the booker
    if (property?.ownerId && property.ownerId !== auth.user.userId) {
      notifyUser(property.ownerId, 'TOUR_BOOKED', {
        propertyTitle,
        date,
        time,
      }).catch(() => {}); // fire-and-forget
    }

    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error: any) {
    console.error('Tour booking error:', error);
    return NextResponse.json({ success: false, message: 'Failed to book tour' }, { status: 500 });
  }
}


export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'renter', 'agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get('propertyId');
    
    const where: any = {};
    if (propertyId) {
      where.propertyId = propertyId;
    }
    
    if ((auth.user.role || '').toUpperCase() !== 'ADMIN') {
      where.OR = [
        { userId: auth.user.userId },
        { property: { ownerId: auth.user.userId } }
      ];
    }

    const bookings = await db.tourBooking.findMany({
      where,
      include: {
        property: {
          select: { title: true, location: true, imageUrl: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Failed to fetch tours' }, { status: 500 });
  }
}
