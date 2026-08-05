import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { emitChatMessage } from '@/lib/chat/events';

function isParticipant(conv: { participants: string }, userId: string): boolean {
  try {
    const participants: string[] = JSON.parse(conv.participants);
    return participants.includes(userId);
  } catch {
    return false;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '50')));

  const conversation = await db.chatConversation.findUnique({ where: { id } });
  if (!conversation || !isParticipant(conversation, auth.user.userId)) {
    return NextResponse.json({ success: false, message: 'Conversation not found' }, { status: 404 });
  }

  const [messages, total] = await Promise.all([
    db.chatMessage.findMany({
      where: { conversationId: id },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'asc' },
    }),
    db.chatMessage.count({ where: { conversationId: id } }),
  ]);

  return NextResponse.json({ success: true, data: messages, total, page, pageSize });
}

export async function POST(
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

  const body = await req.json();
  const { content, type } = body || {};

  if (!content) {
    return NextResponse.json({ success: false, message: 'content is required' }, { status: 400 });
  }

  const message = await db.chatMessage.create({
    data: {
      conversationId: id,
      senderId: auth.user.userId,
      content,
      type: type || 'text',
      readBy: JSON.stringify([auth.user.userId]),
    },
  });

  // Update conversation's updatedAt
  await db.chatConversation.update({ where: { id }, data: { updatedAt: new Date() } });

  try {
    const participants = JSON.parse(conversation.participants) as string[];
    emitChatMessage(id, message, participants);
  } catch (err) {
    console.error('Error emitting chat SSE event:', err);
  }

  return NextResponse.json({ success: true, data: message }, { status: 201 });
}
