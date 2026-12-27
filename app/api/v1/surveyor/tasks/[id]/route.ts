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
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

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
  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';

  const existing = await db.surveyTask.findFirst({
    where: { id, ...(isAdmin ? {} : { surveyorId: auth.user.userId }) },
  });
  if (!existing) return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });

  const body = await req.json();
  const { status, notes, rating } = body || {};

  const validStatuses = ['assigned', 'in_progress', 'completed', 'cancelled'];
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  const updated = await db.surveyTask.update({
    where: { id },
    data: {
      status,
      notes,
      // A6: Only admins may rate surveys (no surveyor self-rating)
      ...(isAdmin && rating !== undefined ? { rating: parseFloat(rating) } : {}),
      completedAt: status === 'completed' ? new Date() : (status ? null : undefined),
    },
  });

  if (updated.propertyId) {
    let propStatus = '';
    if (status === 'in_progress') propStatus = 'verification_in_progress';
    if (status === 'completed') propStatus = 'verification_submitted';

    if (propStatus) {
      await db.property.update({
        where: { id: updated.propertyId },
        data: { status: propStatus }
      });
      
      if (status === 'completed') {
        const property = await db.property.findUnique({ where: { id: updated.propertyId } });
        if (property) {
          await db.notification.create({
            data: {
              userId: property.ownerId,
              title: 'Verification Submitted',
              message: `The surveyor has completed the physical verification for your property "${property.title}". Admin review will happen shortly.`,
              type: 'info',
              link: '/dashboard/user?tab=properties'
            }
          });
        }
      }
    }
  }

  return NextResponse.json({ success: true, data: updated });
}
