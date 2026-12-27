import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { CaseTransferService } from '@/lib/services/case-transfer.service';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  try {
    const claimed = await CaseTransferService.claimCase(id, auth.user.userId, auth.user.role);
    return NextResponse.json({ success: true, data: claimed });
  } catch (err: any) {
    const msg = err?.message || 'Unable to claim case';
    return NextResponse.json({ success: false, message: msg }, { status: 409 });
  }
}
