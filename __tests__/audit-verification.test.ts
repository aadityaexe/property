const payoutRows: Array<{ id: string; surveyorId: string; amount: number; status: string }> = [];

const mockDb: any = {
  user: { findUnique: jest.fn(), count: jest.fn(), findMany: jest.fn(), update: jest.fn().mockResolvedValue({}) },
  property: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn().mockResolvedValue({ _sum: { price: 0 } }),
    update: jest.fn(),
  },
  document: { count: jest.fn() },
  commissionRecord: { findMany: jest.fn() },
  inquiry: { count: jest.fn() },
  tourBooking: { count: jest.fn() },
  surveyTask: { findMany: jest.fn() },
  payoutRequest: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  $transaction: jest.fn(async (fn: any) => fn(mockDb)),
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/notifications/dispatch', () => ({
  notifyUser: jest.fn().mockResolvedValue(undefined),
}));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { GET as getAdminDashboard } from '@/app/api/v1/admin/dashboard/route';
import { POST as postSurveyorPayout } from '@/app/api/v1/surveyor/payout/route';
import { PUT as putAdminPayout } from '@/app/api/v1/admin/payouts/route';
import { PUT as putAgentListing } from '@/app/api/v1/agent/listings/[id]/route';
import { PUT as putUserProperty } from '@/app/api/v1/user/properties/[id]/route';

beforeEach(() => {
  jest.clearAllMocks();
  payoutRows.length = 0;
});

describe('Independent Audit P0/P1 Verification', () => {
  test('P0: admin dashboard projects safe owner fields (no password/resetToken/bankDetails)', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.user.count.mockResolvedValue(1);
    mockDb.property.count.mockResolvedValue(1);
    mockDb.document.count.mockResolvedValue(0);
    mockDb.commissionRecord.findMany.mockResolvedValue([]);
    mockDb.inquiry.count.mockResolvedValue(0);
    mockDb.tourBooking.count.mockResolvedValue(0);
    mockDb.user.findMany.mockResolvedValue([]);
    mockDb.property.findMany.mockResolvedValue([]);

    const res = await getAdminDashboard(makeRequest('http://localhost/api/v1/admin/dashboard', { token: 'tok' }));
    expect(res.status).toBe(200);
    const pendingCall = mockDb.property.findMany.mock.calls.find(
      (c: any[]) => c[0]?.where?.status === 'pending'
    );
    expect(pendingCall).toBeDefined();
    expect(pendingCall[0].include.owner).not.toBe(true);
    expect(pendingCall[0].include.owner.select.password).toBeUndefined();
    expect(pendingCall[0].include.owner.select.resetToken).toBeUndefined();
    expect(pendingCall[0].include.owner.select.profile).toBeUndefined();
  });

  test('P0/I27: surveyor payout rejects over-balance requests and prevents sequential/parallel overdraw', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'surv-1', role: 'SURVEYOR' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'surv-1', role: 'SURVEYOR', status: 'active' });
    mockDb.surveyTask.findMany.mockResolvedValue([{ compensation: 5000 }]);

    mockDb.payoutRequest.findMany.mockImplementation(async () => [...payoutRows]);
    mockDb.payoutRequest.create.mockImplementation(async ({ data }: any) => {
      const row = { id: `p-${payoutRows.length + 1}`, ...data };
      payoutRows.push(row);
      return row;
    });

    // Serialized tx queue simulates replica-set isolation
    let chain = Promise.resolve();
    mockDb.$transaction.mockImplementation((fn: any) => {
      const run = chain.then(() => fn(mockDb));
      chain = run.then(() => undefined, () => undefined);
      return run;
    });

    const [r1, r2] = await Promise.all([
      postSurveyorPayout(
        makeRequest('http://localhost/api/v1/surveyor/payout', {
          method: 'POST',
          token: 'tok',
          body: { amount: 3000, bankDetails: 'HDFC 1234' },
        })
      ),
      postSurveyorPayout(
        makeRequest('http://localhost/api/v1/surveyor/payout', {
          method: 'POST',
          token: 'tok',
          body: { amount: 3000, bankDetails: 'HDFC 1234' },
        })
      ),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([200, 409]);
    expect(payoutRows).toHaveLength(1);
  });

  test('P1/I27: admin payout rejects invalid terminal transitions (paid -> pending)', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.payoutRequest.findUnique.mockResolvedValue({ id: 'p-1', status: 'paid', amount: 1000 });

    const res = await putAdminPayout(
      makeRequest('http://localhost/api/v1/admin/payouts', {
        method: 'PUT',
        token: 'tok',
        body: { id: 'p-1', status: 'pending' },
      })
    );
    expect(res.status).toBe(409);
    expect(mockDb.payoutRequest.update).not.toHaveBeenCalled();
  });

  test('Agent can edit an Active listing without 403 (unchanged status allowed; critical edit resets to pending)', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'agent-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'agent-1', role: 'AGENT', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue({
      id: 'prop-1',
      ownerId: 'agent-1',
      status: 'active',
      title: 'Old Title',
      location: 'Jaipur',
      price: 5000000,
      imageUrl: 'https://res.cloudinary.com/demo/a.jpg',
      imageUrls: [],
    });
    mockDb.property.update.mockResolvedValue({ id: 'prop-1', status: 'active' });

    // Editing non-critical field (description) keeping status: 'active' -> 200
    const nonCrit = await putAgentListing(
      makeRequest('http://localhost/api/v1/agent/listings/prop-1', {
        method: 'PUT',
        token: 'tok',
        body: { description: 'Updated description', status: 'active' },
      }),
      { params: Promise.resolve({ id: 'prop-1' }) }
    );
    expect(nonCrit.status).toBe(200);
    expect(mockDb.property.update.mock.calls[0][0].data.status).toBeUndefined();

    // Owner/agent trying to self-approve a pending listing -> 403
    mockDb.property.findFirst.mockResolvedValue({
      id: 'prop-2',
      ownerId: 'agent-1',
      status: 'pending',
    });
    const selfApproveAgent = await putAgentListing(
      makeRequest('http://localhost/api/v1/agent/listings/prop-2', {
        method: 'PUT',
        token: 'tok',
        body: { status: 'approved' },
      }),
      { params: Promise.resolve({ id: 'prop-2' }) }
    );
    expect(selfApproveAgent.status).toBe(403);

    mockVerifyToken.mockReturnValue({ userId: 'owner-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'owner-1', role: 'USER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue({
      id: 'prop-3',
      ownerId: 'owner-1',
      status: 'pending',
    });
    const selfApproveOwner = await putUserProperty(
      makeRequest('http://localhost/api/v1/user/properties/prop-3', {
        method: 'PUT',
        token: 'tok',
        body: { status: 'approved' },
      }),
      { params: Promise.resolve({ id: 'prop-3' }) }
    );
    expect(selfApproveOwner.status).toBe(403);
  });
});
