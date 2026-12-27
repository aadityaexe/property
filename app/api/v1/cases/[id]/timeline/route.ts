import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { CaseTransferService } from '@/lib/services/case-transfer.service';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;

    const resolvedParams = await params;
    const { id } = resolvedParams;

    const caseItem = await db.case.findUnique({
      where: { id },
      select: {
        id: true,
        createdBy: true,
        currentAssignee: true,
        transfers: { select: { fromUserId: true, toUserId: true } },
      },
    });

    if (!caseItem) {
      return NextResponse.json({ success: false, message: 'Case not found' }, { status: 404 });
    }

    const callerId = authResult.user.userId;
    const isAdmin = (authResult.user.role || '').toUpperCase() === 'ADMIN';
    const isParticipant =
      caseItem.createdBy === callerId ||
      caseItem.currentAssignee === callerId ||
      caseItem.transfers.some((t) => t.fromUserId === callerId || t.toUserId === callerId);

    if (!isAdmin && !isParticipant) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const timeline = await CaseTransferService.getTimeline(id);

    return NextResponse.json({ success: true, data: timeline });
  } catch (error: any) {
    console.error('Timeline fetch error:', error);
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message || 'Internal Server Error'  }, { status: 500 });
  }
}
