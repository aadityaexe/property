import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit, applySlowDown } from '@/lib/rate-limit';
import { sendMail, getOtpEmailTemplate } from '@/lib/mailer';
import { z } from 'zod';
import crypto from 'crypto';

const sendOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  purpose: z.enum(['login', 'register', 'forgot_password']).optional().default('login'),
});

export async function POST(req: NextRequest) {
  // Rate limit: Max 5 OTP requests per 10 minutes per IP
  const rateLimitResult = await rateLimit(req, 5, 10 * 60 * 1000);
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { success: false, message: 'Too many OTP requests. Please wait a few minutes before trying again.' },
      { status: 429, headers: rateLimitResult.headers }
    );
  }

  await applySlowDown(req, 3, 500);

  try {
    const body = await req.json();
    const result = sendOtpSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, purpose } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // Generate numeric 6-digit OTP code
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Remove previous unexpired OTPs for this email and purpose
    await db.otpVerification.deleteMany({
      where: { email: cleanEmail, purpose },
    });

    // Store new purpose-bound OTP in database
    await db.otpVerification.create({
      data: {
        email: cleanEmail,
        code: otpCode,
        purpose,
        expiresAt,
      },
    });

    // Send email via Nodemailer
    const html = getOtpEmailTemplate(otpCode, 10);
    await sendMail({
      to: cleanEmail,
      subject: `Your Verification Code: ${otpCode} - Bharat Bhoomi`,
      html,
    });

    return NextResponse.json({
      success: true,
      message: 'OTP verification code sent successfully to your email.',
    });
  } catch (error: any) {
    console.error('Send OTP Error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send OTP code. Please try again.' },
      { status: 500 }
    );
  }
}
