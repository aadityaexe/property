import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { z } from 'zod';

// ── Allowed URL hosts for document submission ──────────────────────────────
const ALLOWED_DOCUMENT_HOSTS = [
  'res.cloudinary.com',
  'drive.google.com',
  'docs.google.com',
  'storage.googleapis.com',
  'onedrive.live.com',
  '1drv.ms',
  'dropbox.com',
  'www.dropbox.com',
  'dl.dropboxusercontent.com',
];

// ── Allowed document file extensions ──────────────────────────────────────
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];

function validateDocumentUrl(rawUrl: string): { valid: boolean; message?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, message: 'Document URL is not a valid URL.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, message: 'Only HTTPS document URLs are allowed.' };
  }

  const isAllowedHost = ALLOWED_DOCUMENT_HOSTS.some(
    (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
  );
  if (!isAllowedHost) {
    return {
      valid: false,
      message: `Document URL must be from an approved host (Cloudinary, Google Drive, OneDrive, or Dropbox).`,
    };
  }

  // Check extension — skip for drive.google.com (no extension in URL)
  if (!parsed.hostname.includes('google.com') && !parsed.hostname.includes('onedrive') && !parsed.hostname.includes('dropbox')) {
    const pathname = parsed.pathname.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => pathname.endsWith(ext));
    if (!hasValidExt) {
      return {
        valid: false,
        message: `Document URL must point to a supported file type: ${ALLOWED_EXTENSIONS.join(', ')}.`,
      };
    }
  }

  return { valid: true };
}

const createDocumentSchema = z.object({
  title: z.string().min(2, 'Document title is required').max(200, 'Title must be under 200 characters'),
  url: z.string().url('Document URL must be a valid URL').min(5, 'Document URL or file link is required'),
  type: z.string().min(2, 'Document type is required'),
  propertyId: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';

  const where: Record<string, unknown> = { userId: auth.user.userId };
  if (type) where.type = type;
  if (status) where.status = status;

  const documents = await db.document.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          location: true,
        },
      },
    },
  });

  const verified = documents.filter((d) => d.status === 'verified').length;
  const pending = documents.filter((d) => d.status === 'pending').length;
  const rejected = documents.filter((d) => d.status === 'rejected').length;
  const total = documents.length;

  let progress = total > 0 ? Math.round((verified / total) * 100) : 0;
  if (total === 0) progress = 0;

  // Determine Trust Badge Tier
  let trustTier = 'Bronze';
  if (progress >= 100 && total >= 3) trustTier = 'Platinum';
  else if (progress >= 75) trustTier = 'Gold';
  else if (progress >= 40) trustTier = 'Silver';

  // Build category coverage map for guidance
  const docTypeCategories: Record<string, string> = {
    aadhaar: 'KYC',
    pan: 'KYC',
    registry_deed: 'Property Title',
    khatian: 'Land Record',
    mutation_cert: 'Government',
    lpc: 'Government',
    tax_receipt: 'Tax & Dues',
    encumbrance_cert: 'Legal Safety',
  };

  const coveredCategories = new Set(
    documents.filter((d) => d.status === 'verified').map((d) => docTypeCategories[d.type] || 'Other')
  );

  const allCategories = [...new Set(Object.values(docTypeCategories))];
  const missingCategories = allCategories.filter((c) => !coveredCategories.has(c));

  return NextResponse.json({
    success: true,
    data: {
      documents,
      stats: { total, verified, pending, rejected, progress, trustTier, missingCategories },
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const result = createDocumentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { title, url, type, propertyId } = result.data;

    // ── Security: Validate document URL host and extension ────────────────
    const urlCheck = validateDocumentUrl(url);
    if (!urlCheck.valid) {
      return NextResponse.json(
        { success: false, message: urlCheck.message },
        { status: 400 }
      );
    }

    // ── Security: Verify caller owns property, is admin, or assigned surveyor ──
    if (propertyId) {
      const property = await db.property.findUnique({
        where: { id: propertyId },
        select: { id: true, ownerId: true },
      });
      if (!property) {
        return NextResponse.json(
          { success: false, message: 'Property not found' },
          { status: 404 }
        );
      }
      const role = (auth.user.role || '').toUpperCase();
      const isAdmin = role === 'ADMIN';
      const isOwner = property.ownerId === auth.user.userId;
      if (!isAdmin && !isOwner) {
        const assignedSurvey =
          role === 'SURVEYOR'
            ? await db.surveyTask.findFirst({
                where: { propertyId, surveyorId: auth.user.userId },
                select: { id: true },
              })
            : null;
        if (!assignedSurvey) {
          return NextResponse.json(
            { success: false, message: 'Forbidden: you cannot attach verification documents to this property' },
            { status: 403 }
          );
        }
      }
    }

    // ── Prevent duplicate pending submissions of same type + property ──────
    const existingPending = await db.document.findFirst({
      where: {
        userId: auth.user.userId,
        type,
        status: 'pending',
        ...(propertyId
          ? { propertyId }
          : { OR: [{ propertyId: { isSet: false } }, { propertyId: null }] }),
      },
    });
    if (existingPending) {
      return NextResponse.json(
        { success: false, message: 'You already have a pending document of this type under review. Please wait for it to be processed before resubmitting.' },
        { status: 409 }
      );
    }

    const document = await db.document.create({
      data: {
        title,
        url,
        type,
        userId: auth.user.userId,
        propertyId: propertyId || undefined,
        status: 'pending',
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            location: true,
          },
        },
      },
    });

    // Create user notification for submission
    await db.notification.create({
      data: {
        userId: auth.user.userId,
        title: 'Document Submitted for Verification',
        message: `Your document "${title}" has been submitted and is pending verification review. You will be notified once it is processed.`,
        type: 'info',
        link: '/dashboard/verification',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Document submitted successfully for verification.',
      data: document,
    }, { status: 201 });
  } catch (error: unknown) {
    console.error('Verification POST Error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload document for verification.' },
      { status: 500 }
    );
  }
}
