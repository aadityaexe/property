import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const user = await db.user.findUnique({
      where: { id: auth.user.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const {
      firstName,
      lastName,
      phone,
      bio,
      avatarUrl,
      bankDetails,
      licenseNumber,
      brokerageName,
      address,
      city,
      state,
      zipCode,
      country,
    } = body;

    // Update User model fields
    const updatedUser = await db.user.update({
      where: { id: auth.user.userId },
      data: {
        firstName,
        lastName,
        phone,
      },
    });

    // Update or Create Profile model fields
    const updatedProfile = await db.profile.upsert({
      where: { userId: auth.user.userId },
      create: {
        userId: auth.user.userId,
        bio,
        avatarUrl,
        bankDetails,
        licenseNumber,
        brokerageName,
        address,
        city,
        state,
        zipCode,
        country,
      },
      update: {
        bio,
        avatarUrl,
        bankDetails,
        licenseNumber,
        brokerageName,
        address,
        city,
        state,
        zipCode,
        country,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updatedUser,
        profile: updatedProfile,
      },
    });
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
