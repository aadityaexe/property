import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const property = await db.property.findFirst({
    where: { id, status: 'active' },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, phone: true, email: true, profile: true },
      },
    },
  });

  if (!property) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: property });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { requireAuth, isAuthenticated } = await import('@/lib/api-auth');
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || auth.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();

  try {
    const updated = await db.property.update({
      where: { id },
      data: {
        ...(body.isVerified !== undefined && { isVerified: body.isVerified }),
        ...(body.status !== undefined && { status: body.status })
      }
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Failed to update property' }, { status: 500 });
  }
}

