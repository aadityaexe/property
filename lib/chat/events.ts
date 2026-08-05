import { EventEmitter } from 'events';

// Singleton event emitter for in-memory Server-Sent Events dispatching
const globalForChat = globalThis as unknown as { chatEventEmitter: EventEmitter };
export const chatEventEmitter = globalForChat.chatEventEmitter || new EventEmitter();

if (process.env.NODE_ENV !== 'production') {
  globalForChat.chatEventEmitter = chatEventEmitter;
}

chatEventEmitter.setMaxListeners(5000);

export function emitChatMessage(conversationId: string, message: unknown, participants?: string[]) {
  chatEventEmitter.emit(`message:${conversationId}`, message);
  chatEventEmitter.emit('message:any', { conversationId, message, participants: participants || [] });
}
