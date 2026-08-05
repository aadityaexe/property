import { NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { CaseTransferService } from '@/lib/services/case-transfer.service';

export async function GET(req: Request) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;
    const { user } = authResult;

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('pageSize') || searchParams.get('limit') || '20');
    const status = searchParams.get('status') || undefined;
    const caseType = searchParams.get('caseType') || undefined;
    const assignedToMe = searchParams.get('assignedToMe') === 'true';
    const createdByMe = searchParams.get('createdByMe') === 'true';

    const result = await CaseTransferService.listCases({
      userId: user.userId,
      role: user.role,
      status,
      caseType,
      assignedToMe,
      createdByMe,
      page,
      limit,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error('List cases error:', error);
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message || 'Internal Server Error'  }, { status: 500 });
  }
}
