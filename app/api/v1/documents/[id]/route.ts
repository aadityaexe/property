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
  const userRole = (auth.user.role || '').toLowerCase();
  const isAdminOrTeam = userRole === 'admin' || userRole === 'team';

  const doc = await db.document.findFirst({
    where: {
      id,
      ...(isAdminOrTeam ? {} : { userId: auth.user.userId }),
    },
    include: {
      property: { select: { id: true, title: true, location: true } },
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
  const { status, title, rejectionReason } = body || {};

  const validStatuses = ['pending', 'verified', 'rejected'];
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  // Require rejection reason when rejecting
  if (status === 'rejected' && (!rejectionReason || String(rejectionReason).trim().length < 5)) {
    return NextResponse.json(
      { success: false, message: 'A rejection reason (at least 5 characters) is required when rejecting a document.' },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = {};
  if (title) updateData.title = title;
  if (status) {
    updateData.status = status;
    if (status === 'verified') {
      updateData.verifiedAt = new Date();
      updateData.verifiedById = auth.user.userId;
      updateData.rejectionReason = null; // Clear any previous rejection reason
    } else if (status === 'rejected') {
      updateData.rejectionReason = String(rejectionReason).trim();
      updateData.verifiedAt = null;
      updateData.verifiedById = null;
    } else if (status === 'pending') {
      // Reverted to pending — clear all audit fields
      updateData.rejectionReason = null;
      updateData.verifiedAt = null;
      updateData.verifiedById = null;
    }
  }

  const updated = await db.document.update({
    where: { id },
    data: updateData,
  });

  // Notify user on verification status changes
  if ((status === 'verified' || status === 'rejected') && updated.userId) {
    await db.notification.create({
      data: {
        userId: updated.userId,
        title: status === 'verified' ? '✅ Document Verified' : '❌ Document Rejected',
        message: status === 'verified'
          ? `Your document "${updated.title}" has been successfully verified.`
          : `Your document "${updated.title}" was rejected. Reason: ${rejectionReason}`,
        type: status === 'verified' ? 'success' : 'error',
        link: '/dashboard/verification',
      },
    });
  }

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

  // ── Security: Block deletion of documents currently under active review ──
  if (doc.status === 'pending') {
    return NextResponse.json(
      {
        success: false,
        message: 'This document is currently under review and cannot be deleted. Please wait for the review to complete, or contact support.',
      },
      { status: 409 }
    );
  }

  await db.document.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Document deleted successfully.' });
}
