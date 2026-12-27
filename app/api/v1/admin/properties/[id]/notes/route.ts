import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { logPropertyAction } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id: propertyId } = await params;

  try {
    const { content } = (await req.json()) || {};

    if (!content) {
      return NextResponse.json({ success: false, message: 'Content is required' }, { status: 400 });
    }

    const note = await db.propertyNote.create({
      data: {
        content,
        propertyId,
        authorId: auth.user.userId,
      },
      include: {
        author: { select: { firstName: true, lastName: true } }
      }
    });

    await logPropertyAction(auth.user.userId, 'property.note_added', propertyId, { noteId: note.id });

    return NextResponse.json({ success: true, data: note });
  } catch (error: any) {
    console.error('Note add error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
