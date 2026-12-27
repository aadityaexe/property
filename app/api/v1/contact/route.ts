import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const rl = await rateLimit(req, 10, 15 * 60 * 1000, 'contact-post');
  if (!rl.success) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: rl.headers }
    );
  }

  try {
    const body = await req.json();
    const { name, phone, email, subject, message, type } = body || {};
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!name || (!cleanPhone && !hasValidEmail)) {
      return NextResponse.json(
        { success: false, message: 'Name and either phone or a valid email are required' },
        { status: 400 }
      );
    }

    const contact = await db.contactRequest.create({
      data: {
        name: String(name).trim(),
        phone: cleanPhone || '',
        email: cleanEmail || undefined,
        message: message
          ? (subject ? `[${String(subject).trim()}] ${String(message).trim()}` : String(message).trim())
          : (subject ? String(subject).trim() : undefined),
        type: type || 'Contact',
        status: 'New',
      },
    });

    return NextResponse.json({ success: true, data: contact });
  } catch (error) {
    console.error("Error submitting contact request:", error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
