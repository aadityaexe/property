import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { comparePassword, hashPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { currentPassword, newPassword } = body || {};

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { success: false, message: 'currentPassword and newPassword are required' },
      { status: 400 }
    );
  }

  if (newPassword.length < 8) {
    return NextResponse.json(
      { success: false, message: 'New password must be at least 8 characters' },
      { status: 400 }
    );
  }

  const user = await db.user.findUnique({ where: { id: auth.user.userId } });
  if (!user) {
    return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
  }

  const isMatch = await comparePassword(currentPassword, user.password);
  if (!isMatch) {
    return NextResponse.json(
      { success: false, message: 'Current password is incorrect' },
      { status: 400 }
    );
  }

  const hashed = await hashPassword(newPassword);
  await db.user.update({
    where: { id: user.id },
    data: {
      password: hashed,
      sessionVersion: (user.sessionVersion ?? 0) + 1,
    },
  });

  return NextResponse.json({ success: true, message: 'Password changed successfully' });
}
