import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole } from '@/lib/api-auth';
import { logAction } from '@/lib/audit';
import { createNotification } from '@/lib/notifications';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if ('status' in auth) return auth as NextResponse;

  const requests = await db.govtServiceRequest.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      property: { select: { id: true, title: true, location: true } },
      assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
    }
  });

  return NextResponse.json({ success: true, data: requests });
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if ('status' in auth) return auth as NextResponse;

  try {
    const body = await req.json();
    const { id, assignedToId, status, fee, notes } = body || {};

    if (!id) {
      return NextResponse.json({ success: false, message: 'id is required' }, { status: 400 });
    }

    const dataToUpdate: any = {};
    if (assignedToId !== undefined) dataToUpdate.assignedToId = assignedToId === null ? null : assignedToId;
    if (status) dataToUpdate.status = status;
    if (fee !== undefined) dataToUpdate.fee = fee;
    if (notes !== undefined) dataToUpdate.notes = notes;

    // Fetch the original request to know the userId
    const existing = await db.govtServiceRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Request not found' }, { status: 404 });
    }

    const updated = await db.govtServiceRequest.update({
      where: { id },
      data: dataToUpdate,
      include: {
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } }
      }
    });

    // Notify the applicant user if status changed
    if (status && status !== existing.status) {
      await createNotification(
        existing.userId,
        'Government Service Update',
        `Your request for "${existing.serviceType}" has been updated to: ${status.replace(/_/g, ' ').toUpperCase()}.`
      );
    }

    // Notify newly assigned official
    if (assignedToId && assignedToId !== existing.assignedToId) {
      await createNotification(
        assignedToId,
        'New Government Request Assigned',
        `You have been assigned a government service request for "${existing.serviceType}". Please review it in your dashboard.`
      );
    }

    await logAction({ userId: auth.user.userId, action: 'govt_request.updated', entityType: 'govtRequest', entityId: id, details: { ...dataToUpdate } });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    console.error("Error updating GovtServiceRequest:", err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
