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
  const search = await db.savedSearch.findUnique({ where: { id } });

  if (!search || search.userId !== auth.user.userId) {
    return NextResponse.json({ success: false, message: 'Saved search not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: search });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.savedSearch.findUnique({ where: { id } });

  if (!existing || existing.userId !== auth.user.userId) {
    return NextResponse.json({ success: false, message: 'Saved search not found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const { title, criteria, alertEnabled } = body || {};

    const updated = await db.savedSearch.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(criteria !== undefined ? { criteria: typeof criteria === 'string' ? criteria : JSON.stringify(criteria) } : {}),
        ...(alertEnabled !== undefined ? { alertEnabled } : {}),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating saved search:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.savedSearch.findUnique({ where: { id } });

  if (!existing || existing.userId !== auth.user.userId) {
    return NextResponse.json({ success: false, message: 'Saved search not found' }, { status: 404 });
  }

  await db.savedSearch.delete({ where: { id } });

  return NextResponse.json({ success: true, message: 'Deleted successfully' });
}
