const mockDb: any = {
  user: { findUnique: jest.fn(), findMany: jest.fn() },
  property: { findMany: jest.fn() },
  inquiry: { findMany: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/audit', () => ({ logAction: jest.fn().mockResolvedValue(undefined) }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { GET as exportData } from '@/app/api/v1/admin/export/route';

beforeEach(() => jest.clearAllMocks());

describe('I35: Bounded export with safe user projection and formula escaping', () => {
  test('caps user export at 5000, projects safe fields, and neutralizes formula cells', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.user.findMany.mockResolvedValue([
      { id: 'u-1', email: 'a@b.com', firstName: '=SUM(1,1)', lastName: 'X', role: 'USER', phone: '', status: 'active', createdAt: new Date('2026-01-01') },
    ]);

    const res = await exportData(makeRequest('http://localhost/api/v1/admin/export?type=users', { token: 'tok' }));
    expect(res.status).toBe(200);
    const call = mockDb.user.findMany.mock.calls[0][0];
    expect(call.take).toBe(5000);
    expect(call.select.password).toBeUndefined();
    const csv = await res.text();
    expect(csv).toContain("'=SUM(1,1)");
  });
});
