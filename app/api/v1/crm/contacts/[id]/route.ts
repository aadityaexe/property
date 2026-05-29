import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const contact = await db.cRMContact.findFirst({
    where: { id, userId: auth.user.userId },
    include: {
      deals: { orderBy: { createdAt: 'desc' } },
      activities: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });

  if (!contact) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: contact });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.cRMContact.findFirst({ where: { id, userId: auth.user.userId } });
  if (!existing) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });

  const body = await req.json();
  const { name, email, phone, type, source, status, notes } = body;

  const updated = await db.cRMContact.update({
    where: { id },
    data: { name, email, phone, type, source, status, notes },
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
  const existing = await db.cRMContact.findFirst({ where: { id, userId: auth.user.userId } });
  if (!existing) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });

  await db.cRMContact.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Contact deleted' });
}
