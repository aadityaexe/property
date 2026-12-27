import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { encryptBankDetails, decryptBankDetails } from '@/lib/encryption';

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

    if (user.profile && user.profile.bankDetails) {
      user.profile.bankDetails = decryptBankDetails(user.profile.bankDetails) || user.profile.bankDetails;
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

import { z } from 'zod';

const profileUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  bankDetails: z.string().optional(),
  licenseNumber: z.string().optional(),
  brokerageName: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const result = profileUpdateSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid input', errors: result.error.errors },
        { status: 400 }
      );
    }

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
    } = result.data;

    // Update User model fields — preserve omitted values
    const userUpdateData: Record<string, any> = {};
    if (firstName !== undefined) userUpdateData.firstName = firstName;
    if (lastName !== undefined) userUpdateData.lastName = lastName;
    if (phone !== undefined) userUpdateData.phone = phone;

    const updatedUser = await db.user.update({
      where: { id: auth.user.userId },
      data: userUpdateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
      }
    });

    // Preserve omitted profile & bankDetails fields; only clear on explicit empty string
    const profileCreateData: Record<string, any> = { userId: auth.user.userId };
    const profileUpdateData: Record<string, any> = {};

    const copyIfDefined = (key: string, value: any) => {
      if (value !== undefined) {
        profileCreateData[key] = value;
        profileUpdateData[key] = value;
      }
    };

    copyIfDefined('bio', bio);
    copyIfDefined('avatarUrl', avatarUrl);
    copyIfDefined('licenseNumber', licenseNumber);
    copyIfDefined('brokerageName', brokerageName);
    copyIfDefined('address', address);
    copyIfDefined('city', city);
    copyIfDefined('state', state);
    copyIfDefined('zipCode', zipCode);
    copyIfDefined('country', country);

    if (bankDetails !== undefined) {
      const nextBank = bankDetails === '' ? null : encryptBankDetails(bankDetails);
      profileCreateData.bankDetails = nextBank;
      profileUpdateData.bankDetails = nextBank;
    }

    const updatedProfile = await db.profile.upsert({
      where: { userId: auth.user.userId },
      create: profileCreateData as any,
      update: profileUpdateData as any,
    });

    // Return consistent DTO matching GET (decrypted bankDetails)
    const responseProfile = updatedProfile
      ? {
          ...updatedProfile,
          bankDetails: updatedProfile.bankDetails
            ? decryptBankDetails(updatedProfile.bankDetails) || updatedProfile.bankDetails
            : null,
        }
      : null;

    return NextResponse.json({
      success: true,
      data: {
        ...updatedUser,
        profile: responseProfile,
      },
    });
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
