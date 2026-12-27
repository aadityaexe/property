import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const testimonials = await db.testimonial.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: testimonials });
  } catch (error: any) {
    console.error('Error fetching testimonials:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, location, text, rating } = body || {};

    if (!name || !location || !text || !rating) {
      return NextResponse.json({ success: false, error: 'Name, location, text, and rating are required' }, { status: 400 });
    }

    const parsedRating = Number(rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return NextResponse.json({ success: false, error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    const testimonial = await db.testimonial.create({
      data: {
        name: String(name).trim().slice(0, 100),
        location: String(location).trim().slice(0, 120),
        text: String(text).trim().slice(0, 2000),
        rating: Math.round(parsedRating),
        isApproved: false,
      }
    });

    return NextResponse.json({ success: true, data: testimonial });
  } catch (error: any) {
    console.error('Error submitting testimonial:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
