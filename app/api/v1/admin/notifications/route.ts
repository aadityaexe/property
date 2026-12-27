import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { userId, title, message } = body || {};

    if (!title || !message) {
      return NextResponse.json({ success: false, message: 'Title and message are required' }, { status: 400 });
    }

    if (userId && userId !== 'all') {
      // Send to a single user
      const userExists = await db.user.findUnique({ where: { id: userId } });
      if (!userExists) {
        return NextResponse.json({ success: false, message: 'Recipient user not found' }, { status: 404 });
      }

      const notification = await db.notification.create({
        data: {
          userId,
          title,
          message,
        },
      });

      return NextResponse.json({ success: true, data: notification });
    } else {
      // Send to ALL users
      const users = await db.user.findMany({ select: { id: true } });
      
      const notificationsData = users.map((u) => ({
        userId: u.id,
        title,
        message,
        isRead: false,
      }));

      // In MongoDB Prisma, createMany is supported
      const result = await db.notification.createMany({
        data: notificationsData,
      });

      return NextResponse.json({ success: true, data: result });
    }
  } catch (error: any) {
    console.error('Error creating notification:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
