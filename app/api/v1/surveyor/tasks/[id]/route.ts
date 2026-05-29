import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const isAdmin = auth.user.role === 'admin';

  const task = await db.surveyTask.findFirst({
    where: { id, ...(isAdmin ? {} : { surveyorId: auth.user.userId }) },
    include: {
      property: true,
      surveyor: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  if (!task) return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: task });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const isAdmin = auth.user.role === 'admin';

  const existing = await db.surveyTask.findFirst({
    where: { id, ...(isAdmin ? {} : { surveyorId: auth.user.userId }) },
  });
  if (!existing) return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });

  const body = await req.json();
  const { status, notes, rating } = body;

  const validStatuses = ['assigned', 'in_progress', 'completed', 'cancelled'];
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  const updated = await db.surveyTask.update({
    where: { id },
    data: {
      status,
      notes,
      rating: rating !== undefined ? parseFloat(rating) : undefined,
      completedAt: status === 'completed' ? new Date() : undefined,
    },
  });

  return NextResponse.json({ success: true, data: updated });
}
