import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const body = await req.json();
    const { propertyId, content } = body || {};

    if (!propertyId || !content) {
      return NextResponse.json(
        { success: false, message: 'propertyId and content are required' },
        { status: 400 }
      );
    }

    const note = await db.propertyNote.create({
      data: {
        propertyId,
        authorId: auth.user.userId,
        content,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Note added successfully',
      data: note,
    });
  } catch (err: any) {
    console.error('Property note error:', err);
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to add note' },
      { status: 500 }
    );
  }
}
