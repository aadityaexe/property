import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const type = searchParams.get('type') || '';
  const search = searchParams.get('search') || '';

  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const where: any = { AND: [] };

  if (auth.user.role === 'agent') {
    where.AND.push({
      OR: [
        { userId: auth.user.userId },
        { assignedToId: auth.user.userId },
      ],
    });
  }

  if (type) where.AND.push({ type });
  if (search) {
    where.AND.push({
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ],
    });
  }

  const [contacts, total] = await Promise.all([
    db.cRMContact.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    db.cRMContact.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: contacts, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const { name, email, phone, type, source, notes } = body;

  if (!name) {
    return NextResponse.json({ success: false, message: 'name is required' }, { status: 400 });
  }

  const contact = await db.cRMContact.create({
    data: { userId: auth.user.userId, name, email, phone, type, source, notes },
  });

  return NextResponse.json({ success: true, data: contact }, { status: 201 });
}
