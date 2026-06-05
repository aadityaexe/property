import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

// POST /api/v1/surveyor/payout — record a payout request
// (In a real system this would create a payout record; for now it logs and returns success)
export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { amount, notes } = body;

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, message: 'A valid positive amount is required' },
        { status: 400 }
      );
    }

    // TODO: Persist payout request to DB when PayoutRequest model is added to schema
    console.log(`[Payout Request] Surveyor ${auth.user.userId} requested ₹${amount}. Notes: ${notes || '—'}`);

    return NextResponse.json({
      success: true,
      message: `Payout request of ₹${Number(amount).toLocaleString('en-IN')} submitted successfully. It will be processed within 2–3 business days.`,
      data: {
        surveyorId: auth.user.userId,
        amount: Number(amount),
        notes: notes || null,
        status: 'pending',
        requestedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Payout request error:', err);
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to submit payout request' },
      { status: 500 }
    );
  }
}
