import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

function isParticipant(conv: { participants: string }, userId: string): boolean {
  try {
    const participants: string[] = JSON.parse(conv.participants);
    return participants.includes(userId);
  } catch {
    return false;
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const conversation = await db.chatConversation.findUnique({ where: { id } });
  if (!conversation || !isParticipant(conversation, auth.user.userId)) {
    return NextResponse.json({ success: false, message: 'Conversation not found' }, { status: 404 });
  }

  const unread = await db.chatMessage.findMany({
    where: {
      conversationId: id,
      NOT: { readBy: { contains: auth.user.userId } },
    },
    select: { id: true, readBy: true },
    take: 100,
  });

  let updated = 0;
  for (const msg of unread) {
    let readers: string[] = [];
    try {
      const parsed = JSON.parse(msg.readBy || '[]');
      if (Array.isArray(parsed)) readers = parsed;
    } catch {
      readers = [];
    }
    if (!readers.includes(auth.user.userId)) {
      readers.push(auth.user.userId);
      await db.chatMessage.update({
        where: { id: msg.id },
        data: { readBy: JSON.stringify(readers) },
      });
      updated++;
    }
  }

  return NextResponse.json({ success: true, data: { updated } });
}
