import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const testimonials = await db.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: testimonials });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { name, location, text, rating, isApproved } = body || {};
    const testimonial = await db.testimonial.create({
      data: { name, location, text, rating: Number(rating), isApproved: Boolean(isApproved) },
    });
    return NextResponse.json({ success: true, data: testimonial });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { id, name, location, text, rating, isApproved } = body || {};
    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    const updateData: Record<string, any> = {};
    if (name !== undefined) updateData.name = String(name).trim();
    if (location !== undefined) updateData.location = String(location).trim();
    if (text !== undefined) updateData.text = String(text).trim();
    if (rating !== undefined) {
      const n = Number(rating);
      if (!Number.isFinite(n) || n < 1 || n > 5) {
        return NextResponse.json({ success: false, error: 'Rating must be between 1 and 5' }, { status: 400 });
      }
      updateData.rating = Math.round(n);
    }
    if (isApproved !== undefined) updateData.isApproved = Boolean(isApproved);

    const testimonial = await db.testimonial.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ success: true, data: testimonial });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    await db.testimonial.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
