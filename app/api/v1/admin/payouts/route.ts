import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import db from '@/lib/db';
import { decryptBankDetails } from '@/lib/encryption';
import { notifyUser } from '@/lib/notifications/dispatch';
import { z } from 'zod';

const updatePayoutSchema = z.object({
  id: z.string().min(1, 'Payout ID is required'),
  status: z.enum(['pending', 'approved', 'rejected', 'paid']),
  remarks: z.string().max(1000).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const payouts = await db.payoutRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        surveyor: {
          select: { id: true, firstName: true, lastName: true, email: true }
        }
      }
    });

    // Decrypt bank details for admin view
    const mapped = payouts.map(p => ({
      ...p,
      bankDetails: p.bankDetails ? decryptBankDetails(p.bankDetails) : null
    }));

    return NextResponse.json({ success: true, data: mapped });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const parsed = updatePayoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { id, status, remarks } = parsed.data;

    const existing = await db.payoutRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Payout request not found' }, { status: 404 });
    }

    const ALLOWED_TRANSITIONS: Record<string, string[]> = {
      pending: ['approved', 'rejected'],
      approved: ['paid', 'rejected'],
      paid: [],
      rejected: [],
    };

    const allowedNext = ALLOWED_TRANSITIONS[(existing.status || '').toLowerCase()] || [];
    if (status !== existing.status && !allowedNext.includes(status)) {
      return NextResponse.json(
        { success: false, message: `Invalid payout status transition from ${existing.status} to ${status}` },
        { status: 409 }
      );
    }

    const updated = await db.payoutRequest.update({
      where: { id },
      data: {
        status,
        notes: remarks || undefined,
      }
    });

    if (updated.surveyorId) {
      notifyUser(updated.surveyorId, 'PAYOUT_STATUS_CHANGED', {
        amount: String(updated.amount || '0'),
        status: String(status),
        remarks: remarks || '',
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
