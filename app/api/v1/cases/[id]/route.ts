import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;

    const resolvedParams = await params;
    const { id } = resolvedParams;

    const caseItem = await db.case.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
        transfers: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            fromUser: { select: { firstName: true, lastName: true, email: true } },
            toUser: { select: { firstName: true, lastName: true, email: true } }
          }
        },
        _count: { select: { activityLogs: true, transfers: true } }
      }
    });

    if (!caseItem) return NextResponse.json({ success: false, message: 'Case not found'  }, { status: 404 });

    return NextResponse.json({ success: true, data: caseItem });
  } catch (error) {
    console.error('Fetch case error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error'  }, { status: 500 });
  }
}
