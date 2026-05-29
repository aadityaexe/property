import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;
  if (auth.user.role.toLowerCase() !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const search = searchParams.get('search') || '';

  const where: Record<string, unknown> = {};

  if (search) {
    where.title = { contains: search };
  }

  const [services, total] = await Promise.all([
    db.service.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    db.service.count({ where }),
  ]);

  return NextResponse.json({
    success: true,
    data: services,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;
  if (auth.user.role.toLowerCase() !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { slug, title, description, icon, features, href, color } = body;

    if (!slug || !title || !description || !href) {
      return NextResponse.json(
        { success: false, message: 'Slug, title, description, and href are required' },
        { status: 400 }
      );
    }

    const newService = await db.service.create({
      data: {
        slug,
        title,
        description,
        icon: icon || 'ShieldCheck',
        features: features || [],
        href,
        color: color || 'bg-primary/10 text-primary',
      },
    });

    return NextResponse.json({ success: true, data: newService }, { status: 201 });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create service' },
      { status: 500 }
    );
  }
}
