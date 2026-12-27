const mockDb: any = {
  user: { findUnique: jest.fn() },
  chatConversation: { findUnique: jest.fn() },
  chatMessage: { findMany: jest.fn(), count: jest.fn(), update: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/chat/events', () => ({ emitChatMessage: jest.fn() }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { GET as getMessages } from '@/app/api/v1/chat/conversations/[id]/messages/route';
import { PATCH as markRead } from '@/app/api/v1/chat/conversations/[id]/read/route';

beforeEach(() => jest.clearAllMocks());

describe('I28: Chat newest-page cursor pagination and read watermark', () => {
  test('returns newest messages in ascending display order with hasMore/nextCursor', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.chatConversation.findUnique.mockResolvedValue({ id: 'c-1', participants: '["u-1","u-2"]' });

    const d3 = new Date('2026-01-03T00:00:00Z');
    const d2 = new Date('2026-01-02T00:00:00Z');
    const d1 = new Date('2026-01-01T00:00:00Z');
    mockDb.chatMessage.findMany.mockResolvedValue([
      { id: 'm3', createdAt: d3 },
      { id: 'm2', createdAt: d2 },
      { id: 'm1', createdAt: d1 },
    ]);
    mockDb.chatMessage.count.mockResolvedValue(3);

    const res = await getMessages(
      makeRequest('http://localhost/api/v1/chat/conversations/c-1/messages?pageSize=2', { token: 'tok' }),
      { params: Promise.resolve({ id: 'c-1' }) }
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.map((m: any) => m.id)).toEqual(['m2', 'm3']);
    expect(json.hasMore).toBe(true);
    expect(json.nextCursor).toBe(d2.toISOString());
  });

  test('PATCH /read appends caller to readBy', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.chatConversation.findUnique.mockResolvedValue({ id: 'c-1', participants: '["u-1","u-2"]' });
    mockDb.chatMessage.findMany.mockResolvedValue([{ id: 'm1', readBy: '["u-2"]' }]);
    mockDb.chatMessage.update.mockResolvedValue({});

    const res = await markRead(
      makeRequest('http://localhost/api/v1/chat/conversations/c-1/read', { method: 'PATCH', token: 'tok' }),
      { params: Promise.resolve({ id: 'c-1' }) }
    );
    expect(res.status).toBe(200);
    expect(mockDb.chatMessage.update).toHaveBeenCalledWith({
      where: { id: 'm1' },
      data: { readBy: '["u-2","u-1"]' },
    });
  });
});
