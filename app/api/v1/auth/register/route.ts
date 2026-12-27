import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit, applySlowDown } from '@/lib/rate-limit';
import { hashPassword, generateToken } from '@/lib/auth';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().trim().min(7).max(20).optional().or(z.literal('')),
  role: z.string().optional(),
});

export async function POST(req: NextRequest) {
  // Allow a maximum of 5 registration attempts per 1 hour per IP
  const rateLimitResult = await rateLimit(req, 5, 3600000);
  
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: rateLimitResult.headers }
    );
  }

  await applySlowDown(req, 3, 500);

  try {
    const body = await req.json();
    
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }
    
    const { email, password, firstName, lastName, phone } = result.data;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already in use' },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await db.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        firstName,
        lastName,
        phone: phone || null,
        role: 'USER' as any,
        profile: {
          create: {}
        }
      },
    });

    const token = generateToken({ userId: user.id, role: user.role, sv: user.sessionVersion ?? 0 });

    const userWithoutPassword = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const response = NextResponse.json(
      {
        success: true,
        token,
        user: userWithoutPassword,
      },
      { status: 201 }
    );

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
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
