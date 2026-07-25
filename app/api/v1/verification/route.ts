import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { z } from 'zod';

const createDocumentSchema = z.object({
  title: z.string().min(2, 'Document title is required'),
  url: z.string().min(5, 'Document URL or file link is required'),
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

  return NextResponse.json({
    success: true,
    data: {
      documents,
      stats: { total, verified, pending, rejected, progress, trustTier },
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
        title: 'Document Uploaded',
        message: `Your document "${title}" has been submitted and is pending verification review.`,
        type: 'info',
        link: '/dashboard/verification',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Document submitted successfully for verification.',
      data: document,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Verification POST Error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload document for verification.' },
      { status: 500 }
    );
  }
}
