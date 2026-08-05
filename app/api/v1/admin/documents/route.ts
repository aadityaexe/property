import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  // Standardized role check — admin only
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const type = searchParams.get('type') || 'all';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '50')));

    const where: Record<string, unknown> = {};
    if (status !== 'all') where.status = status;
    if (type !== 'all') where.type = type;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [documents, total] = await Promise.all([
      db.document.findMany({
        where,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
          property: { select: { id: true, title: true, location: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.document.count({ where }),
    ]);

    // Include verifier info for verified documents
    const verifierIds = [...new Set(documents.filter(d => d.verifiedById).map(d => d.verifiedById as string))];
    const verifiers = verifierIds.length > 0
      ? await db.user.findMany({
          where: { id: { in: verifierIds } },
          select: { id: true, firstName: true, lastName: true, email: true },
        })
      : [];
    const verifierMap = Object.fromEntries(verifiers.map(v => [v.id, v]));

    const enriched = documents.map((d) => ({
      ...d,
      fileUrl: d.url,
      documentType: d.type,
      verifiedBy: d.verifiedById ? verifierMap[d.verifiedById] || null : null,
    }));

    // Summary stats for the admin
    const stats = {
      total,
      pending: await db.document.count({ where: { status: 'pending' } }),
      verified: await db.document.count({ where: { status: 'verified' } }),
      rejected: await db.document.count({ where: { status: 'rejected' } }),
    };

    return NextResponse.json({ success: true, data: enriched, total, page, pageSize, stats });
  } catch (error: unknown) {
    const message = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (error as Error).message;
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { id, status, rejectionReason } = body || {};

    if (!id) {
      return NextResponse.json({ success: false, message: 'Document id is required' }, { status: 400 });
    }

    const validStatuses = ['pending', 'verified', 'rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
    }

    // Require rejection reason when rejecting
    if (status === 'rejected' && (!rejectionReason || String(rejectionReason).trim().length < 5)) {
      return NextResponse.json(
        { success: false, message: 'A rejection reason (at least 5 characters) is required.' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { status };
    if (status === 'verified') {
      updateData.verifiedAt = new Date();
      updateData.verifiedById = auth.user.userId;
      updateData.rejectionReason = null;
    } else if (status === 'rejected') {
      updateData.rejectionReason = String(rejectionReason).trim();
      updateData.verifiedAt = null;
      updateData.verifiedById = null;
    } else if (status === 'pending') {
      updateData.rejectionReason = null;
      updateData.verifiedAt = null;
      updateData.verifiedById = null;
    }

    const document = await db.document.update({
      where: { id },
      data: updateData,
    });

    // Notify user with rich message including rejection reason
    if ((status === 'verified' || status === 'rejected') && document.userId) {
      await db.notification.create({
        data: {
          userId: document.userId,
          title: status === 'verified' ? '✅ Document Verified' : '❌ Document Rejected',
          message: status === 'verified'
            ? `Your document "${document.title}" has been successfully verified by our team.`
            : `Your document "${document.title}" was rejected. Reason: ${String(rejectionReason).trim()}. Please re-upload a corrected version.`,
          type: status === 'verified' ? 'success' : 'error',
          link: '/dashboard/verification',
        },
      });
    }

    return NextResponse.json({ success: true, data: document });
  } catch (error: unknown) {
    const message = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (error as Error).message;
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { id } = (await req.json()) || {};
    if (!id) return NextResponse.json({ success: false, message: 'Document id is required' }, { status: 400 });
    await db.document.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Document deleted.' });
  } catch (error: unknown) {
    const message = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (error as Error).message;
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
