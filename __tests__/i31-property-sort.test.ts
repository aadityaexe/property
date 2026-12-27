const mockDb: any = {
  property: { findMany: jest.fn(), count: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));

import { getProperties } from '@/lib/services/property.service';

beforeEach(() => jest.clearAllMocks());

describe('I31: Server-side sorting and minSafety filter', () => {
  test('applies minSafety and deterministic orderBy tie-breakers', async () => {
    mockDb.property.findMany.mockResolvedValue([]);
    mockDb.property.count.mockResolvedValue(0);

    await getProperties({ sort: 'price_asc', minSafety: 8 });
    const call = mockDb.property.findMany.mock.calls[0][0];
    expect(call.where.safetyRating).toEqual({ gte: 8 });
    expect(call.orderBy).toEqual([{ price: 'asc' }, { id: 'asc' }]);

    mockDb.property.findMany.mockClear();
    await getProperties({ sort: 'safety_desc' });
    expect(mockDb.property.findMany.mock.calls[0][0].orderBy).toEqual([{ safetyRating: 'desc' }, { id: 'desc' }]);
  });
});
