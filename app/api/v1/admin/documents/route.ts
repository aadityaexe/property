import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || auth.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const type = searchParams.get('type') || 'all';

    const where: any = {};
    if (status !== 'all') {
      where.status = status;
    }
    if (type !== 'all') {
      where.type = type;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const documents = await db.document.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        property: { select: { id: true, title: true, location: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    // Normalize field names for frontend (url → fileUrl, type → documentType)
    const normalized = documents.map((d: any) => ({
      ...d,
      fileUrl: d.url,
      documentType: d.type,
    }));

    return NextResponse.json({ success: true, data: normalized });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || auth.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, status } = body || {};
    
    const document = await db.document.update({
      where: { id },
      data: { status }
    });

    if ((status === 'verified' || status === 'rejected') && document.userId) {
      await db.notification.create({
        data: {
          userId: document.userId,
          title: `Document ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your document "${document.title}" has been ${status}.`,
          type: status === 'verified' ? 'success' : 'error',
          link: '/dashboard/user?tab=documents'
        }
      });
    }

    return NextResponse.json({ success: true, data: document });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || auth.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { id } = (await req.json()) || {};
    await db.document.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
