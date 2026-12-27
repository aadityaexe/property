import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole } from '@/lib/api-auth';
import { logAction } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['government', 'govt-partner', 'admin']);
  if ('status' in auth) return auth as NextResponse;

  const requests = await db.govtServiceRequest.findMany({
    where: { assignedToId: auth.user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      property: { select: { id: true, title: true, location: true } }
    }
  });

  return NextResponse.json({ success: true, data: requests });
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['government', 'govt-partner', 'admin']);
  if ('status' in auth) return auth as NextResponse;

  try {
    const body = await req.json();
    const { id, status, notes, fee } = body || {};

    if (!id) {
      return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
    }

    // Verify the request is actually assigned to this user
    const existing = await db.govtServiceRequest.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    if (existing.assignedToId !== auth.user.userId && (auth.user.role || '').toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    const dataToUpdate: any = {};
    if (status) dataToUpdate.status = status;
    if (notes !== undefined) dataToUpdate.notes = notes;
    if (fee !== undefined) dataToUpdate.fee = fee;

    const updated = await db.govtServiceRequest.update({
      where: { id },
      data: dataToUpdate,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        property: { select: { id: true, title: true, location: true } }
      }
    });

    if (status && status !== existing.status) {
      await db.notification.create({
        data: {
          userId: existing.userId,
          title: 'Government Service Update',
          message: `Your request for ${existing.serviceType} is now: ${status.replace('_', ' ').toUpperCase()}`,
          type: 'document'
        }
      });
    }

    await logAction({ userId: auth.user.userId, action: 'govt_request.worked', entityType: 'govtRequest', entityId: id, details: { status, notes } });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    console.error("Govt Request Update Error:", err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
