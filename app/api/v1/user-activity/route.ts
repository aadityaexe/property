import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    // We can also allow anonymous tracking using a session ID, but for now we require auth.
    // Let's just return 200 for anonymous so we don't break the frontend, but we won't log it to a specific user.
    return NextResponse.json({ success: true, message: 'anonymous' });
  }

  try {
    const body = await req.json();
    const { action, propertyId, details } = body || {};

    if (!action) {
      return NextResponse.json({ success: false, message: 'Action is required' }, { status: 400 });
    }

    // Log the activity
    await db.userActivityLog.create({
      data: {
        userId: auth.user.userId,
        propertyId: propertyId || null,
        action,
        details: details ? JSON.stringify(details) : null,
      },
    });

    // Calculate lead score increment based on action
    let scoreIncrement = 0;
    switch (action) {
      case 'view':
        scoreIncrement = 5;
        break;
      case 'save':
        scoreIncrement = 15;
        break;
      case 'inquiry':
        scoreIncrement = 30;
        break;
      case 'tour_booking':
        scoreIncrement = 50;
        break;
      default:
        scoreIncrement = 1;
    }



    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error logging user activity:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
