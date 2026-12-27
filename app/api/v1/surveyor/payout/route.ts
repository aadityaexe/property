import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { encryptBankDetails } from '@/lib/encryption';
import { z } from 'zod';

const payoutSchema = z.object({
  amount: z.coerce.number().finite('Amount must be finite').positive('Amount must be positive').max(10_000_000, 'Amount exceeds limit'),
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
    const requestedPaise = Math.round(amount * 100);

    // Retry on MongoDB write conflict (P2034); touch shared per-surveyor User doc to serialize concurrent payouts (I27 / A7)
    const MAX_RETRIES = 6;
    let txResult: { error: 'INSUFFICIENT_BALANCE'; availablePaise: number } | { payoutRequest: any } | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        txResult = await db.$transaction(async (tx) => {
          // Shared write lock on the surveyor's User document forces P2034 conflict on concurrent payout requests
          await tx.user.update({
            where: { id: auth.user.userId },
            data: { updatedAt: new Date() },
          });

          const [completedTasks, existingPayouts] = await Promise.all([
            tx.surveyTask.findMany({
              where: { surveyorId: auth.user.userId, status: 'completed' },
              select: { compensation: true },
            }),
            tx.payoutRequest.findMany({
              where: {
                surveyorId: auth.user.userId,
                status: { in: ['pending', 'approved', 'paid'] },
              },
              select: { amount: true },
            }),
          ]);

          const earnedPaise = completedTasks.reduce(
            (sum, t) => sum + Math.round((t.compensation || 0) * 100),
            0
          );
          const reservedOrPaidPaise = existingPayouts.reduce(
            (sum, p) => sum + Math.round((p.amount || 0) * 100),
            0
          );
          const availablePaise = Math.max(0, earnedPaise - reservedOrPaidPaise);

          if (requestedPaise > availablePaise) {
            return { error: 'INSUFFICIENT_BALANCE' as const, availablePaise };
          }

          const created = await tx.payoutRequest.create({
            data: {
              surveyorId: auth.user.userId,
              amount,
              notes: notes || null,
              bankDetails: encryptBankDetails(bankDetails),
              status: 'pending',
            },
          });

          return { payoutRequest: created };
        });
        break;
      } catch (err: any) {
        if (err?.code === 'P2034' && attempt < MAX_RETRIES) {
          const delay = 50 * attempt + Math.floor(Math.random() * 120);
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        throw err;
      }
    }

    if (!txResult) {
      return NextResponse.json({ success: false, message: 'Concurrent payout conflict, please retry.' }, { status: 409 });
    }

    if ('error' in txResult && txResult.error === 'INSUFFICIENT_BALANCE') {
      const availableRupees = (txResult.availablePaise / 100).toLocaleString('en-IN');
      return NextResponse.json(
        {
          success: false,
          message: `Insufficient available balance. Available: ₹${availableRupees}`,
        },
        { status: 409 }
      );
    }

    const payoutRequest = (txResult as { payoutRequest: any }).payoutRequest;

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
