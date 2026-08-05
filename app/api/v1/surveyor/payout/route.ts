import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { encryptBankDetails } from '@/lib/encryption';
import { z } from 'zod';

const payoutSchema = z.object({
  amount: z.coerce.number().positive('Amount must be positive'),
  notes: z.string().max(500).optional(),
  bankDetails: z.string().min(1, 'Bank details are required'),
});

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const payouts = await db.payoutRequest.findMany({
      where: { surveyorId: auth.user.userId },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: payouts });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const parsed = payoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { amount, notes, bankDetails } = parsed.data;

    const payoutRequest = await db.payoutRequest.create({
      data: {
        surveyorId: auth.user.userId,
        amount,
        notes: notes || null,
        bankDetails: encryptBankDetails(bankDetails),
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      message: `Payout request of ₹${amount.toLocaleString('en-IN')} submitted successfully. It will be processed within 2–3 business days.`,
      data: payoutRequest,
    });
  } catch (err: any) {
    console.error('Payout request error:', err);
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to submit payout request' },
      { status: 500 }
    );
  }
}
