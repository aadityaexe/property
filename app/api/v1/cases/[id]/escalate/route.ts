import { NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { CaseTransferService } from '@/lib/services/case-transfer.service';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;
    const { user } = authResult;

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await req.json();
    const { remarks } = body || {};

    const updatedCase = await CaseTransferService.escalateCase(id, user.userId, remarks);

    return NextResponse.json({ success: true, data: updatedCase });
  } catch (error: any) {
    console.error('Escalate case error:', error);
    const status = error.message?.includes('cannot escalate') || error.message?.includes('Only the current') ? 403 : 500;
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message || 'Internal Server Error'  }, { status });
  }
}
