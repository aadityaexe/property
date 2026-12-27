import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import cloudinary from '@/lib/cloudinary';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

/**
 * Authorized signed download URL for private KYC / verification documents (A9 / I38).
 * Accessible only by document owner, ADMIN, or assigned SURVEYOR on the linked property.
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

  let isAssignedSurveyor = false;
  if (!isAdmin && !isOwner && role === 'SURVEYOR' && doc.propertyId) {
    const task = await db.surveyTask.findFirst({
      where: { propertyId: doc.propertyId, surveyorId: auth.user.userId },
      select: { id: true },
    });
    isAssignedSurveyor = Boolean(task);
  }

  if (!isAdmin && !isOwner && !isAssignedSurveyor) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const storagePublicId = (doc as any).storagePublicId;
  const storageResourceType = (doc as any).storageResourceType || 'raw';

  if (storagePublicId) {
    const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5 minutes
    const signedUrl = cloudinary.utils.private_download_url(storagePublicId, '', {
      resource_type: storageResourceType,
      type: 'authenticated',
      expires_at: expiresAt,
    });
    return NextResponse.json({ success: true, data: { url: signedUrl, expiresAt } });
  }

  // Legacy public URL fallback (not yet migrated)
  return NextResponse.json({ success: true, data: { url: doc.url, legacy: true } });
}
