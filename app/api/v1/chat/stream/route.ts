import { NextRequest } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { chatEventEmitter } from '@/lib/chat/events';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 });
  }

  const userId = auth.user.userId;
  const url = new URL(req.url);
  const conversationId = url.searchParams.get('conversationId');

  // Verify participation if a specific conversation is subscribed to
  if (conversationId) {
    const conversation = await db.chatConversation.findUnique({ where: { id: conversationId } });
    if (!conversation) {
      return new Response(JSON.stringify({ success: false, error: 'Conversation not found' }), { status: 404 });
    }
    try {
      const participants: string[] = JSON.parse(conversation.participants);
      if (!participants.includes(userId)) {
        return new Response(JSON.stringify({ success: false, error: 'Access denied' }), { status: 403 });
      }
    } catch {
      return new Response(JSON.stringify({ success: false, error: 'Invalid participants metadata' }), { status: 500 });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (event: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          // Controller closed or unreachable
        }
      };

      // Initial connection acknowledgment
      sendEvent('connected', { userId, conversationId, timestamp: new Date().toISOString() });

      const onMessage = (msg: unknown) => {
        sendEvent('message', msg);
      };

      const onAnyMessage = ({ conversationId: msgConvId, message, participants }: { conversationId: string; message: unknown; participants: string[] }) => {
        if (participants.includes(userId)) {
          sendEvent('message', { conversationId: msgConvId, ...(typeof message === 'object' && message ? message : { data: message }) });
        }
      };

      if (conversationId) {
        chatEventEmitter.on(`message:${conversationId}`, onMessage);
      } else {
        chatEventEmitter.on('message:any', onAnyMessage);
      }

      // Heartbeat ping every 30 seconds to keep TCP socket alive
      const interval = setInterval(() => {
        sendEvent('ping', { timestamp: new Date().toISOString() });
      }, 30000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        if (conversationId) {
          chatEventEmitter.off(`message:${conversationId}`, onMessage);
        } else {
          chatEventEmitter.off('message:any', onAnyMessage);
        }
        try {
          controller.close();
        } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Content-Encoding': 'none',
    },
  });
}
