import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || '10')));
  const status = searchParams.get('status') || '';

  const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';
  const where: Record<string, unknown> = isAdmin ? {} : { surveyorId: auth.user.userId };
  if (status) where.status = status;

  const [tasks, total] = await Promise.all([
    db.surveyTask.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { 
          select: { 
            id: true, 
            title: true, 
            location: true, 
            price: true, 
            listingType: true,
            beds: true,
            baths: true,
            area: true,
            imageUrl: true,
            owner: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } } 
          } 
        },
        surveyor: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    db.surveyTask.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: tasks, total, page, pageSize });
}
