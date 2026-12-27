import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit, applySlowDown } from '@/lib/rate-limit';
import { generateToken, hashPassword } from '@/lib/auth';
import { z } from 'zod';

const verifyOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  code: z.string().length(6, 'OTP must be 6 digits'),
  purpose: z.enum(['login', 'register', 'forgot_password']).optional().default('login'),
});

export async function POST(req: NextRequest) {
  // Rate limit: Max 5 verification attempts per 10 minutes per IP
  const rateLimitResult = await rateLimit(req, 5, 10 * 60 * 1000);
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { success: false, message: 'Too many verification attempts. Please wait before trying again.' },
      { status: 429, headers: rateLimitResult.headers }
    );
  }

  await applySlowDown(req, 3, 500);

  try {
    const body = await req.json();
    const result = verifyOtpSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, code, purpose } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // Find valid unexpired purpose-matched OTP record
    const otpRecord = await db.otpVerification.findFirst({
      where: {
        email: cleanEmail,
        code,
        purpose,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP code.' },
        { status: 400 }
      );
    }

    // Atomically consume OTP record so concurrent attempts cannot reuse it
    const consumed = await db.otpVerification.deleteMany({
      where: {
        id: otpRecord.id,
        email: cleanEmail,
        code,
        purpose,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (consumed.count !== 1) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP code.' },
        { status: 400 }
      );
    }

    // Check if user exists
    let user = await db.user.findUnique({
      where: { email: cleanEmail },
    });

    if (user) {
      if (user.status === 'suspended' || user.status === 'banned') {
        return NextResponse.json(
          { success: false, message: 'Your account has been suspended. Please contact support.' },
          { status: 403 }
        );
      }
    } else {
      // Automatically register new user on valid OTP login
      const defaultPassword = await hashPassword(`OTP_${Math.random().toString(36).substring(2, 10)}`);
      const nameParts = cleanEmail.split('@')[0].split('.');
      const firstName = nameParts[0] ? nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1) : 'User';
      const lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : '';

      user = await db.user.create({
        data: {
          email: cleanEmail,
          password: defaultPassword,
          firstName,
          lastName: lastName || null,
          role: 'USER' as any,
          status: 'active',
        },
      });
    }

    const token = generateToken({ userId: user.id, role: user.role, sv: user.sessionVersion ?? 0 });

    const userWithoutPassword = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const response = NextResponse.json({
      success: true,
      message: 'OTP verified successfully.',
      token,
      user: userWithoutPassword,
    });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60, // 1 hour
    });

    return response;
  } catch (error: any) {
    console.error('Verify OTP Error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during verification.' },
      { status: 500 }
    );
  }
}
