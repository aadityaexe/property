import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const searches = await db.savedSearch.findMany({
    where: { userId: auth.user.userId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, data: searches });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { title, criteria, alertEnabled } = body || {};

    if (!title) {
      return NextResponse.json({ success: false, message: 'title is required' }, { status: 400 });
    }

    const savedSearch = await db.savedSearch.create({
      data: {
        userId: auth.user.userId,
        title,
        criteria: typeof criteria === 'string' ? criteria : JSON.stringify(criteria || {}),
        alertEnabled: alertEnabled ?? true,
      },
    });

    return NextResponse.json({ success: true, data: savedSearch }, { status: 201 });
  } catch (error) {
    console.error('Error creating saved search:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
