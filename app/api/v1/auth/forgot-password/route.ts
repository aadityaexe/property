import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit, applySlowDown } from '@/lib/rate-limit';
import { sendMail, getPasswordResetEmailTemplate } from '@/lib/mailer';
import crypto from 'crypto';
import { z } from 'zod';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate request using Zod
    const result = forgotPasswordSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }
    const { email } = result.data;
    const cleanEmail = email.toLowerCase().trim();

    // Apply rate limiting: Max 3 requests per 10 minutes per IP
    const rateLimitResult = await rateLimit(req, 3, 600000);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        { status: 429, headers: rateLimitResult.headers }
      );
    }

    await applySlowDown(req, 2, 1000);

    const user = await db.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      // Don't leak whether the email exists or not
      return NextResponse.json({ success: true, message: 'If that email is registered, we have sent a reset link.' });
    }

    // Generate a secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    await db.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // Build reset URL
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const resetUrl = `${siteUrl}/auth/reset-password?token=${resetToken}`;

    // Send email via Nodemailer
    const html = getPasswordResetEmailTemplate(resetUrl);
    await sendMail({
      to: cleanEmail,
      subject: 'Reset Your Password - Bharat Bhoomi',
      html,
    });

    return NextResponse.json({ success: true, message: 'If that email is registered, we have sent a reset link.' });
  } catch (error: any) {
    console.error('Forgot Password Error:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
