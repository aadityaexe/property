const mockDb = {
  user: { findUnique: jest.fn() },
  transaction: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
  property: { count: jest.fn() },
  inquiry: { count: jest.fn() },
  commissionRecord: { findMany: jest.fn() },
  blogPost: { update: jest.fn() },
  testimonial: { create: jest.fn() },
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
import { POST as postTransaction } from '@/app/api/v1/transactions/route';
import { PATCH as patchTransaction } from '@/app/api/v1/transactions/[id]/route';
import { GET as getAgentDashboard } from '@/app/api/v1/agent/dashboard/route';
import { PUT as putBlog } from '@/app/api/v1/admin/blog/route';
import { POST as postTestimonial } from '@/app/api/v1/testimonials/route';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Stage 6 Operations', () => {
  test('I27: transactions validate finite positive amount and normalize ADMIN role check', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });

    const negRes = await postTransaction(
      makeRequest('http://localhost/api/v1/transactions', {
        method: 'POST',
        token: 'tok',
        body: { amount: -50, type: 'fee', method: 'manual' },
      })
    );
    expect(negRes.status).toBe(400);

    mockDb.transaction.create.mockResolvedValue({ id: 'tx-1', status: 'Pending' });
    const okRes = await postTransaction(
      makeRequest('http://localhost/api/v1/transactions', {
        method: 'POST',
        token: 'tok',
        body: { amount: 5000, type: 'fee', method: 'manual', status: 'Paid' },
      })
    );
    expect(okRes.status).toBe(201);
    expect(mockDb.transaction.create.mock.calls[0][0].data.status).toBe('Pending');

    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.transaction.findUnique.mockResolvedValue({ id: 'tx-1', userId: 'u-1', status: 'Pending' });
    mockDb.transaction.update.mockResolvedValue({ id: 'tx-1', status: 'Paid', amount: 5000, type: 'fee' });

    const patchRes = await patchTransaction(
      makeRequest('http://localhost/api/v1/transactions/tx-1', {
        method: 'PATCH',
        token: 'tok',
        body: { status: 'paid' },
      }),
      { params: Promise.resolve({ id: 'tx-1' }) }
    );
    expect(patchRes.status).toBe(200);
  });

  test('I34/A11: agent dashboard uses real current-month paid commissions (not * 0.15)', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'a-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'a-1', role: 'AGENT', status: 'active' });
    mockDb.property.count.mockResolvedValue(2);
    mockDb.inquiry.count.mockResolvedValue(4);
    mockDb.commissionRecord.findMany.mockResolvedValue([
      { amount: 10000, status: 'paid', paymentDate: new Date('2020-01-10'), createdAt: new Date('2020-01-10') },
      { amount: 2500, status: 'paid', paymentDate: new Date(), createdAt: new Date() },
    ]);

    const res = await getAgentDashboard(makeRequest('http://localhost/api/v1/agent/dashboard', { token: 'tok' }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.totalRevenue).toBe(12500);
    expect(json.data.monthlyRevenue).toBe(2500);
  });

  test('I36: blog PUT allowlists fields and testimonials validate rating 1..5', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.blogPost.update.mockResolvedValue({ id: 'b-1' });

    const blogRes = await putBlog(
      makeRequest('http://localhost/api/v1/admin/blog', {
        method: 'PUT',
        token: 'tok',
        body: { id: 'b-1', title: 'Updated', __injectedField: 'evil' },
      })
    );
    expect(blogRes.status).toBe(200);
    expect(mockDb.blogPost.update.mock.calls[0][0].data.__injectedField).toBeUndefined();

    const badRating = await postTestimonial(
      makeRequest('http://localhost/api/v1/testimonials', {
        method: 'POST',
        body: { name: 'A', location: 'Jaipur', text: 'Great', rating: 9 },
      })
    );
    expect(badRating.status).toBe(400);
  });
});
