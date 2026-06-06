import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET() {
  try {
    const testimonials = await db.testimonial.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: testimonials });
  } catch (error: any) {
    console.error('Error fetching testimonials:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { name, location, text, rating } = body;
    
    if (!name || !location || !text || !rating) {
      return NextResponse.json({ success: false, error: 'Name, location, text, and rating are required' }, { status: 400 });
    }

    const testimonial = await db.testimonial.create({
      data: {
        name,
        location,
        text,
        rating: Number(rating),
        isApproved: false,
      }
    });

    return NextResponse.json({ success: true, data: testimonial });
  } catch (error: any) {
    console.error('Error submitting testimonial:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
