const mockDb: any = {
  user: { findUnique: jest.fn() },
  testimonial: { update: jest.fn() },
  howItWorksStep: { update: jest.fn() },
  $runCommandRaw: jest.fn(),
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { PUT as putSettings } from '@/app/api/v1/admin/settings/route';
import { PUT as putTestimonial } from '@/app/api/v1/admin/testimonials/route';
import { PUT as putHowItWorks } from '@/app/api/v1/admin/how-it-works/route';

beforeEach(() => jest.clearAllMocks());

describe('I36: Singleton SiteSettings zero-safe and CMS allowlists', () => {
  test('SiteSettings preserves explicit 0 values and writes singletonKey', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.$runCommandRaw
      .mockResolvedValueOnce({ cursor: { firstBatch: [] } })
      .mockResolvedValueOnce({ cursor: { firstBatch: [] } })
      .mockResolvedValueOnce({ ok: 1 });

    const res = await putSettings(
      makeRequest('http://localhost/api/v1/admin/settings', {
        method: 'PUT',
        token: 'tok',
        body: { statProperties: 0, statOwners: 0, phone: '+91 11111 11111' },
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.singletonKey).toBe('default');
    expect(json.data.statProperties).toBe(0);
    expect(json.data.statOwners).toBe(0);
  });

  test('testimonials and how-it-works allowlist fields and reject bad rating', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });

    const bad = await putTestimonial(
      makeRequest('http://localhost/api/v1/admin/testimonials', {
        method: 'PUT',
        token: 'tok',
        body: { id: 't-1', rating: 10 },
      })
    );
    expect(bad.status).toBe(400);

    mockDb.howItWorksStep.update.mockResolvedValue({ id: 'h-1' });
    const ok = await putHowItWorks(
      makeRequest('http://localhost/api/v1/admin/how-it-works', {
        method: 'PUT',
        token: 'tok',
        body: { id: 'h-1', title: 'Step 1', __evil: true },
      })
    );
    expect(ok.status).toBe(200);
    expect(mockDb.howItWorksStep.update.mock.calls[0][0].data.__evil).toBeUndefined();
  });
});
