import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

/**
 * Audit Log Viewer — Admin only
 */
export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '25')));
  const action = searchParams.get('action') || '';
  const entityType = searchParams.get('entityType') || '';
  const userId = searchParams.get('userId') || '';

  const where: any = {};
  if (action) where.action = action;
  if (entityType) where.entityType = entityType;
  if (userId) where.userId = userId;

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    }),
    db.auditLog.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: logs, total, page, pageSize });
}
