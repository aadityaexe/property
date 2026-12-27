import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';
    const where: any = isAdmin ? {} : { userId: auth.user.userId };

    const transactions = await db.transaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true }
        }
      }
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { amount, type, method, status } = body || {};

    if (amount === undefined || !type || !method) {
      return NextResponse.json({ success: false, message: 'amount, type, and method are required' }, { status: 400 });
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 1_000_000_000) {
      return NextResponse.json({ success: false, message: 'amount must be a finite positive number' }, { status: 400 });
    }

    const isAdmin = (auth.user.role || '').toUpperCase() === 'ADMIN';
    const transaction = await db.transaction.create({
      data: {
        userId: auth.user.userId,
        amount: parsedAmount,
        type: String(type).trim().slice(0, 64),
        method: String(method).trim().slice(0, 64),
        status: isAdmin && status ? String(status).trim() : 'Pending',
      },
    });

    return NextResponse.json({ success: true, data: transaction }, { status: 201 });
  } catch (err: any) {
    console.error('Error creating transaction:', err);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
