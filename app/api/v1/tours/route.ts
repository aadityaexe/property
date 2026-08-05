import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { z } from 'zod';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'agent', 'admin']);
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

    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error: any) {
    console.error('Tour booking error:', error);
    return NextResponse.json({ success: false, message: 'Failed to book tour' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['user', 'buyer', 'seller', 'agent', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get('propertyId');
    
    const where: any = {};
    if (propertyId) {
      where.propertyId = propertyId;
      // If querying by propertyId, we might be the owner. Let's not strictly filter by userId here 
      // if they just want to see bookings for their property, but to be safe, we just return the user's own bookings.
      // A more robust implementation would check if auth user is the owner of the property.
    }
    
    where.userId = auth.user.userId;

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
