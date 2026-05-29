import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const body = await req.json();
  const { status, notes, priority } = body;

  // Only the property owner (seller view) can update inquiry status
  const inquiry = await db.inquiry.findUnique({
    where: { id },
    include: { property: { select: { ownerId: true } } },
  });

  if (!inquiry) {
    return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
  }

  const userId = auth.user.userId;
  const isSender = inquiry.userId === userId;
  const isOwner = inquiry.property?.ownerId === userId;

  if (!isSender && !isOwner) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const updated = await db.inquiry.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(priority ? { priority } : {}),
    },
  });

  return NextResponse.json({ success: true, data: updated });
}
