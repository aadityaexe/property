import { safeJsonLd } from '@/lib/seo/schema';

const mockDb = {
  user: {
    findUnique: jest.fn(),
  },
  property: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
  },
  govtServiceRequest: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  notification: {
    create: jest.fn(),
  },
  tourBooking: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: mockDb,
  db: mockDb,
}));

jest.mock('@/lib/audit', () => ({
  logAction: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/lib/notifications/dispatch', () => ({
  notifyUser: jest.fn().mockResolvedValue(undefined),
}));

const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) =>
    h?.startsWith('Bearer ') ? h.slice(7) : null,
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { NextRequest } from 'next/server';
import { getProperties } from '@/lib/services/property.service';
import { GET as getPropertyById } from '@/app/api/v1/properties/[id]/route';
import { GET as getLocations } from '@/app/api/v1/properties/locations/route';
import { GET as getAnalytics } from '@/app/api/v1/properties/[id]/analytics/route';
import { PUT as putGovtRequest } from '@/app/api/v1/government/requests/route';
import { PATCH as patchTour } from '@/app/api/v1/tours/[id]/route';
import { PUT as putUserProperty } from '@/app/api/v1/user/properties/[id]/route';
import { PUT as putAgentListing } from '@/app/api/v1/agent/listings/[id]/route';

function makeReq(url: string, opts: { method?: string; body?: any; token?: string } = {}) {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.token) headers['authorization'] = `Bearer ${opts.token}`;
  return new NextRequest(url, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockDb.user.findUnique.mockImplementation(async ({ where }: any) => {
    const payload = mockVerifyToken.mock.results[mockVerifyToken.mock.results.length - 1]?.value;
    if (!payload) return null;
    return { id: where.id, role: (payload.role || 'USER').toUpperCase(), status: 'active' };
  });
});

describe('Stage 1 Hotfixes', () => {
  test('I11: safeJsonLd escapes HTML-significant characters and line terminators', () => {
    const raw = {
      title: '</script><script>alert("x")</script>',
      note: 'a & b > c < d\u2028e\u2029f',
    };
    const out = safeJsonLd(raw);
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<');
    expect(out).not.toContain('>');
    expect(out).not.toContain('&');
    expect(out).toContain('\\u003c/script\\u003e');
    expect(out).toContain('\\u0026');
    expect(out).toContain('\\u2028');
    expect(out).toContain('\\u2029');
    expect(JSON.parse(out)).toEqual(raw);
  });

  test('I04: getProperties enforces approved/active visibility unless explicitly authorized', async () => {
    mockDb.property.findMany.mockResolvedValue([]);
    mockDb.property.count.mockResolvedValue(0);

    await getProperties({ status: 'pending' });
    expect(mockDb.property.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { in: ['approved', 'active'] },
        }),
      })
    );

    mockDb.property.findMany.mockClear();
    await getProperties({ status: 'pending', allowUnpublishedStatus: true });
    expect(mockDb.property.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { equals: 'pending', mode: 'insensitive' },
        }),
      })
    );
  });

  test('I04: GET /api/v1/properties/[id] restricts status and omits owner.profile', async () => {
    mockDb.property.findFirst.mockResolvedValue(null);
    const res = await getPropertyById(makeReq('http://localhost/api/v1/properties/abc'), {
      params: Promise.resolve({ id: 'abc' }),
    });
    expect(res.status).toBe(404);
    const call = mockDb.property.findFirst.mock.calls[0][0];
    expect(call.where.status).toEqual({ in: ['approved', 'active'] });
    expect(call.include.owner.select.profile).toBeUndefined();
    expect(call.include.owner.select.password).toBeUndefined();
  });

  test('I04: GET /api/v1/properties/locations filters to approved/active', async () => {
    mockDb.property.findMany.mockResolvedValue([{ location: 'Jaipur' }]);
    const res = await getLocations();
    expect(res.status).toBe(200);
    expect(mockDb.property.findMany.mock.calls[0][0].where.status).toEqual({
      in: ['approved', 'active'],
    });
  });

  test('I08: PUT /api/v1/government/requests projects safe user fields instead of user: true', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'gov-1', role: 'GOVERNMENT' });
    mockDb.govtServiceRequest.findUnique.mockResolvedValue({
      id: 'req-1',
      assignedToId: 'gov-1',
      userId: 'user-1',
      serviceType: 'mutation',
      status: 'pending',
    });
    mockDb.govtServiceRequest.update.mockResolvedValue({
      id: 'req-1',
      status: 'in_progress',
      user: { id: 'user-1', firstName: 'A', lastName: 'B', email: 'a@b.com' },
    });

    const res = await putGovtRequest(
      makeReq('http://localhost/api/v1/government/requests', {
        method: 'PUT',
        token: 'tok',
        body: { id: 'req-1', status: 'in_progress', notes: 'Reviewing' },
      })
    );
    expect(res.status).toBe(200);
    const updateCall = mockDb.govtServiceRequest.update.mock.calls[0][0];
    expect(updateCall.include.user).not.toBe(true);
    expect(updateCall.include.user.select).toEqual({
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    });
  });

  test('I13: GET /api/v1/properties/[id]/analytics hides unpublished properties and internal timeline', async () => {
    mockVerifyToken.mockReturnValue(null);
    mockDb.property.findUnique.mockResolvedValue({
      id: 'prop-1',
      ownerId: 'owner-1',
      status: 'pending',
      cases: [],
    });
    const hiddenRes = await getAnalytics(
      makeReq('http://localhost/api/v1/properties/prop-1/analytics'),
      { params: Promise.resolve({ id: 'prop-1' }) }
    );
    expect(hiddenRes.status).toBe(404);

    mockDb.property.findUnique.mockResolvedValue({
      id: 'prop-2',
      ownerId: 'owner-1',
      status: 'approved',
      trustScore: 80,
      riskLevel: 'LOW',
      verifiedBadge: true,
      isVerified: true,
      cases: [
        {
          status: 'PUBLISHED',
          transfers: [{ fromUser: { id: 'staff-1', role: 'LEAD_EXECUTIVE' } }],
        },
      ],
    });
    const pubRes = await getAnalytics(
      makeReq('http://localhost/api/v1/properties/prop-2/analytics'),
      { params: Promise.resolve({ id: 'prop-2' }) }
    );
    expect(pubRes.status).toBe(200);
    const json = await pubRes.json();
    expect(json.data.timeline).toEqual([]);
    expect(mockDb.property.findUnique.mock.calls[1][0].include.cases.include.transfers).toBe(false);
  });

  test('I10: PATCH /api/v1/tours/[id] blocks uppercase CONFIRMED/COMPLETED from booker', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'booker-1', role: 'USER' });
    const validTourId = '507f1f77bcf86cd799439011';
    mockDb.tourBooking.findUnique.mockResolvedValue({
      id: validTourId,
      userId: 'booker-1',
      status: 'pending',
      property: { id: 'prop-1', title: 'Plot', ownerId: 'owner-1' },
    });

    const badIdRes = await patchTour(
      makeReq('http://localhost/api/v1/tours/not-an-objectid', {
        method: 'PATCH',
        token: 'tok',
        body: { status: 'cancelled' },
      }),
      { params: Promise.resolve({ id: 'not-an-objectid' }) }
    );
    expect(badIdRes.status).toBe(400);

    for (const attempted of ['CONFIRMED', 'Confirmed', 'COMPLETED', ' completed ']) {
      const res = await patchTour(
        makeReq(`http://localhost/api/v1/tours/${validTourId}`, {
          method: 'PATCH',
          token: 'tok',
          body: { status: attempted },
        }),
        { params: Promise.resolve({ id: validTourId }) }
      );
      expect(res.status).toBe(403);
    }
    expect(mockDb.tourBooking.update).not.toHaveBeenCalled();
  });

  test('I05: PUT /api/v1/user/properties/[id] blocks owner moderation status changes', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'owner-1', role: 'USER' });
    mockDb.property.findFirst.mockResolvedValue({
      id: 'prop-1',
      ownerId: 'owner-1',
      status: 'pending',
    });

    const res = await putUserProperty(
      makeReq('http://localhost/api/v1/user/properties/prop-1', {
        method: 'PUT',
        token: 'tok',
        body: { title: 'Updated', status: 'approved' },
      }),
      { params: Promise.resolve({ id: 'prop-1' }) }
    );
    expect(res.status).toBe(403);
    expect(mockDb.property.update).not.toHaveBeenCalled();
  });

  test('I05: PUT /api/v1/agent/listings/[id] blocks self-approval while allowing draft/sold/rented', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'agent-1', role: 'AGENT' });
    mockDb.property.findFirst.mockResolvedValue({
      id: 'prop-1',
      ownerId: 'agent-1',
      status: 'pending',
    });

    for (const forbidden of ['approved', 'active', 'ACTIVE', 'rejected']) {
      const res = await putAgentListing(
        makeReq('http://localhost/api/v1/agent/listings/prop-1', {
          method: 'PUT',
          token: 'tok',
          body: { status: forbidden },
        }),
        { params: Promise.resolve({ id: 'prop-1' }) }
      );
      expect(res.status).toBe(403);
    }
    expect(mockDb.property.update).not.toHaveBeenCalled();

    mockDb.property.update.mockResolvedValue({ id: 'prop-1', status: 'draft' });
    const okRes = await putAgentListing(
      makeReq('http://localhost/api/v1/agent/listings/prop-1', {
        method: 'PUT',
        token: 'tok',
        body: { status: 'draft' },
      }),
      { params: Promise.resolve({ id: 'prop-1' }) }
    );
    expect(okRes.status).toBe(200);
    expect(mockDb.property.update).toHaveBeenCalled();
  });
});
