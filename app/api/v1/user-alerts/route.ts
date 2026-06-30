import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    if (!auth.user.userId.match(/^[0-9a-fA-F]{24}$/)) {
      return NextResponse.json({ success: true, data: [] });
    }

    const notifications = await db.notification.findMany({
      where: { userId: auth.user.userId },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: notifications });
  } catch (error: any) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    if (!auth.user.userId.match(/^[0-9a-fA-F]{24}$/)) {
      return NextResponse.json({ success: true });
    }

    const body = await req.json();
    const { id, read } = body || {};

    if (id === 'all') {
      await db.notification.updateMany({
        where: { userId: auth.user.userId, isRead: false },
        data: { isRead: Boolean(read) }
      });
      return NextResponse.json({ success: true });
    }

    const notification = await db.notification.update({
      where: { id, userId: auth.user.userId },
      data: { isRead: Boolean(read) },
    });

    return NextResponse.json({ success: true, data: notification });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
