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

describe('I35: Cursor-batched export with no silent 5000 cap', () => {
  test('fetches all pages via cursor batches, projects safe fields, and escapes formula cells', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });

    const page1 = Array.from({ length: 500 }, (_, i) => ({
      id: `u-${i}`,
      email: `u${i}@b.com`,
      firstName: i === 0 ? '=SUM(1,1)' : 'Name',
      lastName: 'X',
      role: 'USER',
      phone: '',
      status: 'active',
      createdAt: new Date('2026-01-01'),
    }));
    const page2 = [
      { id: 'u-500', email: 'u500@b.com', firstName: 'Last', lastName: 'Y', role: 'USER', phone: '', status: 'active', createdAt: new Date('2026-01-01') },
    ];
    mockDb.user.findMany.mockResolvedValueOnce(page1).mockResolvedValueOnce(page2);

    const res = await exportData(makeRequest('http://localhost/api/v1/admin/export?type=users', { token: 'tok' }));
    expect(res.status).toBe(200);
    expect(mockDb.user.findMany).toHaveBeenCalledTimes(2);
    expect(mockDb.user.findMany.mock.calls[0][0].take).toBe(500);
    expect(mockDb.user.findMany.mock.calls[1][0].cursor).toEqual({ id: 'u-499' });
    expect(mockDb.user.findMany.mock.calls[0][0].select.password).toBeUndefined();
    const csv = await res.text();
    expect(csv).toContain("'=SUM(1,1)");
    expect(csv).toContain('u500@b.com');
  });
});
