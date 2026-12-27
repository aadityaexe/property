import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import cloudinary from '@/lib/cloudinary';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

const REVIEWER_ROLES = new Set([
  'LEAD_EXECUTIVE',
  'TEAM_LEADER',
  'VERIFICATION_EXECUTIVE',
  'QUALITY_CHECK',
  'AREA_MANAGER',
  'STATE_HEAD',
]);

/**
 * Authorized signed download URL for private KYC / verification documents (A9 / I38).
 * Accessible only by document owner, ADMIN, assigned SURVEYOR, or assigned case reviewer (A1).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const doc = await db.document.findUnique({ where: { id } });
  if (!doc) {
    return NextResponse.json({ success: false, message: 'Document not found' }, { status: 404 });
  }

  const role = (auth.user.role || '').toUpperCase();
  const isAdmin = role === 'ADMIN';
  const isOwner = doc.userId === auth.user.userId;

  let isAssignedReviewer = false;
  if (!isAdmin && !isOwner && doc.propertyId) {
    if (role === 'SURVEYOR') {
      const task = await db.surveyTask.findFirst({
        where: { propertyId: doc.propertyId, surveyorId: auth.user.userId },
        select: { id: true },
      });
      isAssignedReviewer = Boolean(task);
    } else if (REVIEWER_ROLES.has(role)) {
      const assignedCase = await db.case.findFirst({
        where: {
          propertyId: doc.propertyId,
          OR: [
            { currentAssignee: auth.user.userId },
            { createdBy: auth.user.userId },
          ],
        },
        select: { id: true },
      });
      isAssignedReviewer = Boolean(assignedCase);
    }
  }

  if (!isAdmin && !isOwner && !isAssignedReviewer) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const storagePublicId = (doc as any).storagePublicId;
  const storageResourceType = (doc as any).storageResourceType || 'raw';

  const shouldRedirect = req.nextUrl.searchParams.get('redirect') === '1';

  if (storagePublicId) {
    const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5 minutes
    const signedUrl = cloudinary.utils.private_download_url(storagePublicId, '', {
      resource_type: storageResourceType,
      type: 'authenticated',
      expires_at: expiresAt,
    });
    if (shouldRedirect) {
      return NextResponse.redirect(signedUrl);
    }
    return NextResponse.json({ success: true, data: { url: signedUrl, expiresAt } });
  }

  // Legacy public URL fallback (not yet migrated)
  if (shouldRedirect && doc.url) {
    return NextResponse.redirect(doc.url);
  }
  return NextResponse.json({ success: true, data: { url: doc.url, legacy: true } });
}
