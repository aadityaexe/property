import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
  const status = searchParams.get('status') || '';

  const where: any = {};
  if (status) {
    where.status = status;
  }

  try {
    const [inquiries, total] = await Promise.all([
      db.inquiry.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              price: true,
              location: true,
              imageUrl: true,
            },
          },
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      }),
      db.inquiry.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: inquiries,
      total,
      page,
      pageSize,
    });
  } catch (error: any) {
    console.error('Error fetching admin inquiries:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
