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
  const doc = await db.document.findFirst({
    where: {
      id,
      OR: [
        { userId: auth.user.userId },
        // Admins can see all
        ...(auth.user.role === 'admin' ? [{}] : []),
      ],
    },
  });

  if (!doc) return NextResponse.json({ success: false, message: 'Document not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: doc });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const body = await req.json();
  const { status, title } = body || {};

  const validStatuses = ['pending', 'verified', 'rejected'];
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  const updated = await db.document.update({
    where: { id },
    data: { status, title },
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const doc = await db.document.findFirst({
    where: { id, userId: auth.user.userId },
  });

  if (!doc) return NextResponse.json({ success: false, message: 'Document not found' }, { status: 404 });

  await db.document.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Document deleted' });
}
