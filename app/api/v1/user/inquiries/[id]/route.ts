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
  const { status, notes, priority } = body || {};

  const normalizedRole = (auth.user.role || '').toUpperCase();
  const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'AGENT';

  // Only the property owner (seller view) can update inquiry status
  const inquiry = await db.inquiry.findUnique({
    where: { id },
    include: { property: { select: { ownerId: true } } },
  });

  if (!isAdmin) {
    return NextResponse.json({ success: false, message: 'Forbidden. CRM capabilities are restricted to Admins and Agents.' }, { status: 403 });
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
