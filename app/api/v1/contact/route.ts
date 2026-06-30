import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, message, type } = body || {};

    if (!name || !phone) {
      return NextResponse.json({ success: false, message: 'Name and phone are required' }, { status: 400 });
    }

    const contact = await db.contactRequest.create({
      data: { name, phone, email, message, type: type || 'Contact', status: 'New' }
    });

    return NextResponse.json({ success: true, data: contact });
  } catch (error) {
    console.error("Error submitting contact request:", error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
