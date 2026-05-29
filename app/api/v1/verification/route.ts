import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || '';

  const where: Record<string, unknown> = { userId: auth.user.userId };
  if (type) where.type = type;

  const documents = await db.document.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  const verified = documents.filter((d) => d.status === 'verified').length;
  const pending = documents.filter((d) => d.status === 'pending').length;
  const total = documents.length;
  const progress = total > 0 ? Math.round((verified / total) * 100) : 0;

  return NextResponse.json({
    success: true,
    data: {
      documents,
      stats: { total, verified, pending, rejected: total - verified - pending, progress },
    },
  });
}
