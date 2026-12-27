import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';

  const where: Record<string, unknown> = {};
  const userRole = (auth.user.role || '').toUpperCase();
  if (userRole !== 'ADMIN' && userRole !== 'TEAM' && userRole !== 'TEAM_LEADER') {
    where.userId = auth.user.userId;
  }
  if (type) where.type = type;
  if (status) where.status = status;

  const [documents, total] = await Promise.all([
    db.document.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { 
        property: { select: { id: true, title: true, location: true, price: true, status: true } },
        user: { select: { id: true, firstName: true, lastName: true, role: true, profile: { select: { avatarUrl: true } } } }
      }
    }),
    db.document.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: documents, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { title, url, type, propertyId } = body || {};

  if (!title || !url || !type) {
    return NextResponse.json(
      { success: false, message: 'title, url and type are required' },
      { status: 400 }
    );
  }

  if (propertyId) {
    const property = await db.property.findUnique({
      where: { id: propertyId },
      select: { id: true, ownerId: true },
    });
    if (!property) {
      return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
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
          { success: false, message: 'Forbidden: you cannot attach documents to this property' },
          { status: 403 }
        );
      }
    }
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
  });

  return NextResponse.json({ success: true, data: document }, { status: 201 });
}
