const mockDb: any = {
  user: { findUnique: jest.fn() },
  property: { findFirst: jest.fn(), findMany: jest.fn() },
  savedProperty: { findMany: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { GET, POST, DELETE } from '@/app/api/v1/user/saved-properties/route';

beforeEach(() => jest.clearAllMocks());

describe('I32: SavedProperty atomic join collection', () => {
  test('POST upserts, GET queries approved/active, DELETE uses deleteMany', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue({ id: 'p-1' });
    mockDb.savedProperty.upsert.mockResolvedValue({});

    const postRes = await POST(
      makeRequest('http://localhost/api/v1/user/saved-properties', {
        method: 'POST',
        token: 'tok',
        body: { propertyId: 'p-1' },
      })
    );
    expect(postRes.status).toBe(200);
    expect(mockDb.savedProperty.upsert).toHaveBeenCalledWith({
      where: { userId_propertyId: { userId: 'u-1', propertyId: 'p-1' } },
      create: { userId: 'u-1', propertyId: 'p-1' },
      update: {},
    });

    mockDb.savedProperty.findMany.mockResolvedValue([{ propertyId: 'p-1' }]);
    mockDb.property.findMany.mockResolvedValue([{ id: 'p-1', status: 'approved' }]);
    const getRes = await GET(makeRequest('http://localhost/api/v1/user/saved-properties', { token: 'tok' }));
    expect(getRes.status).toBe(200);
    expect(mockDb.property.findMany.mock.calls[0][0].where.status).toEqual({ in: ['approved', 'active'] });

    mockDb.savedProperty.deleteMany.mockResolvedValue({ count: 1 });
    const delRes = await DELETE(
      makeRequest('http://localhost/api/v1/user/saved-properties?propertyId=p-1', { method: 'DELETE', token: 'tok' })
    );
    expect(delRes.status).toBe(200);
    expect(mockDb.savedProperty.deleteMany).toHaveBeenCalledWith({ where: { userId: 'u-1', propertyId: 'p-1' } });
  });
});
