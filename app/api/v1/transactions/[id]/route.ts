import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { notifyUser } from '@/lib/notifications/dispatch';

const VALID_TRANSACTION_STATUSES = ['pending', 'paid', 'completed', 'failed', 'refunded', 'cancelled'];

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const transaction = await db.transaction.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } }
    }
  });

  if (!transaction) {
    return NextResponse.json({ success: false, message: 'Transaction not found' }, { status: 404 });
  }

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN' && auth.user.userId !== transaction.userId) {
    return NextResponse.json({ success: false, message: 'Unauthorized access' }, { status: 403 });
  }

  return NextResponse.json({ success: true, data: transaction });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const existing = await db.transaction.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ success: false, message: 'Transaction not found' }, { status: 404 });
  }

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Only administrators can update transaction records' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { status, amount, type, method } = body || {};

    if (status && !VALID_TRANSACTION_STATUSES.includes(status.toLowerCase())) {
      return NextResponse.json(
        { success: false, message: `Invalid status. Must be one of: ${VALID_TRANSACTION_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    const normalizedStatus = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : undefined;

    const parsedAmount = amount !== undefined ? Number(amount) : undefined;
    if (parsedAmount !== undefined && (!Number.isFinite(parsedAmount) || parsedAmount <= 0)) {
      return NextResponse.json({ success: false, message: 'amount must be a finite positive number' }, { status: 400 });
    }

    const updated = await db.transaction.update({
      where: { id },
      data: {
        ...(normalizedStatus !== undefined ? { status: normalizedStatus } : {}),
        ...(parsedAmount !== undefined ? { amount: parsedAmount } : {}),
        ...(type !== undefined ? { type: String(type).trim().slice(0, 64) } : {}),
        ...(method !== undefined ? { method: String(method).trim().slice(0, 64) } : {}),
      },
    });

    if (normalizedStatus && normalizedStatus !== existing.status) {
      const notifStatus = normalizedStatus.toLowerCase() === 'paid' ? 'completed' : normalizedStatus.toLowerCase();
      notifyUser(existing.userId, 'TRANSACTION_STATUS_CHANGED', {
        amount: String(updated.amount),
        type: updated.type,
        status: notifStatus,
      }).catch((e) => console.error('Failed dispatching TRANSACTION_STATUS_CHANGED notification:', e));
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    console.error('Error updating transaction:', err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized: Cannot delete transaction records' }, { status: 403 });
  }

  const { id } = await params;
  const existing = await db.transaction.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ success: false, message: 'Transaction not found' }, { status: 404 });
  }

  await db.transaction.delete({ where: { id } });

  return NextResponse.json({ success: true, message: 'Transaction deleted successfully' });
}
