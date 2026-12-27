import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit, applySlowDown } from '@/lib/rate-limit';
import { comparePassword, generateToken } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: NextRequest) {
  // Allow a maximum of 5 login attempts per 15 minutes per IP
  const rateLimitResult = await rateLimit(req, 5, 15 * 60 * 1000);
  
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: rateLimitResult.headers }
    );
  }

  // Artificial slow-down if attempts > 3
  await applySlowDown(req, 3, 500);

  try {
    const body = await req.json();
    
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }

const PRIVILEGED_DEMO_EMAILS = new Set([
  'demo_agent1@bharatbhoomi.com',
  'admin@rajrealestate.com',
  'demo_surveyor1@bharatbhoomi.com',
  'demo_team1@bharatbhoomi.com',
  'demo_government1@bharatbhoomi.com',
]);

    const { email, password } = result.data;
    const normalizedEmail = email.trim().toLowerCase();

    // A12 / I43: Block privileged demo accounts in production on the server
    if (
      process.env.NODE_ENV === 'production' &&
      process.env.ALLOW_DEMO_LOGINS !== 'true' &&
      (PRIVILEGED_DEMO_EMAILS.has(normalizedEmail) ||
        normalizedEmail.startsWith('demo_') ||
        normalizedEmail.endsWith('@demo.test'))
    ) {
      return NextResponse.json(
        { success: false, message: 'Demo logins are disabled in production.' },
        { status: 403 }
      );
    }

    const user = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Block suspended or banned accounts
    if (user.status === 'suspended' || user.status === 'banned') {
      return NextResponse.json(
        { success: false, message: 'Your account has been suspended. Please contact support.' },
        { status: 403 }
      );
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
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
