import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

  const request = await db.govtServiceRequest.findFirst({
    where: { id, ...(isAdmin ? {} : { userId: auth.user.userId }) },
    include: {
      property: { select: { id: true, title: true, location: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  if (!request) {
    return NextResponse.json({ success: false, message: 'Request not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: request });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Users can add notes; admins can update status
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

  const existing = await db.govtServiceRequest.findFirst({
    where: { id, ...(isAdmin ? {} : { userId: auth.user.userId }) },
  });

  if (!existing) {
    return NextResponse.json({ success: false, message: 'Request not found' }, { status: 404 });
  }

  const body = await req.json();
  const data: Record<string, unknown> = {};

  if (isAdmin && body.status) {
    const validStatuses = ['pending', 'submitted', 'processing', 'completed', 'rejected'];
    if (!validStatuses.includes(body.status)) {
      return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
    }
    data.status = body.status;
  }

  if (body.notes !== undefined) data.notes = body.notes;

  const updated = await db.govtServiceRequest.update({ where: { id }, data });
  return NextResponse.json({ success: true, data: updated });
}
