import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const user = await db.user.findUnique({
    where: { id: auth.user.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
      profile: true,
    },
  });

  if (!user) {
    return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: user });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { firstName, lastName, phone, address, city, state, zipCode, country, bio, avatarUrl } = body || {};

  const updated = await db.user.update({
    where: { id: auth.user.userId },
    data: {
      firstName,
      lastName,
      phone,
      profile: {
        upsert: {
          create: { address, city, state, zipCode, country, bio, avatarUrl },
          update: { address, city, state, zipCode, country, bio, avatarUrl },
        },
      },
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      profile: true,
    },
  });

  return NextResponse.json({ success: true, data: updated });
}
