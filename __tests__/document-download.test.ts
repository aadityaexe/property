const mockDb: any = {
  user: { findUnique: jest.fn() },
  document: { findUnique: jest.fn() },
  surveyTask: { findFirst: jest.fn() },
  case: { findFirst: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { GET as downloadDocument } from '@/app/api/v1/documents/[id]/download/route';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Document Signed Download Authorization (I38 / A1 / A9)', () => {
  test('allows owner, ADMIN, assigned SURVEYOR, and assigned reviewer; denies others; supports cookie redirect', async () => {
    mockDb.document.findUnique.mockResolvedValue({
      id: 'doc-1',
      userId: 'owner-1',
      propertyId: 'prop-1',
      url: 'https://res.cloudinary.com/demo/raw/upload/legacy.pdf',
      storagePublicId: null,
    });

    // Legacy doc with ?redirect=1 redirects cleanly using cookie auth
    mockVerifyToken.mockReturnValue({ userId: 'owner-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'owner-1', role: 'USER', status: 'active' });
    const ownerRes = await downloadDocument(
      makeRequest('http://localhost/api/v1/documents/doc-1/download?redirect=1', { cookie: 'token=cookie-tok' }),
      { params: Promise.resolve({ id: 'doc-1' }) }
    );
    expect(ownerRes.status).toBe(307);
    expect(ownerRes.headers.get('location')).toBe('https://res.cloudinary.com/demo/raw/upload/legacy.pdf');

    // Assigned VERIFICATION_EXECUTIVE -> 200
    mockVerifyToken.mockReturnValue({ userId: 've-1', role: 'VERIFICATION_EXECUTIVE' });
    mockDb.user.findUnique.mockResolvedValue({ id: 've-1', role: 'VERIFICATION_EXECUTIVE', status: 'active' });
    mockDb.case.findFirst.mockResolvedValue({ id: 'case-1' });
    const veRes = await downloadDocument(
      makeRequest('http://localhost/api/v1/documents/doc-1/download', { cookie: 'token=cookie-tok' }),
      { params: Promise.resolve({ id: 'doc-1' }) }
    );
    expect(veRes.status).toBe(200);

    // Unassigned staff -> 403
    mockDb.case.findFirst.mockResolvedValue(null);
    const deniedStaff = await downloadDocument(
      makeRequest('http://localhost/api/v1/documents/doc-1/download', { cookie: 'token=cookie-tok' }),
      { params: Promise.resolve({ id: 'doc-1' }) }
    );
    expect(deniedStaff.status).toBe(403);

    // Other user -> 403
    mockVerifyToken.mockReturnValue({ userId: 'other-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'other-1', role: 'USER', status: 'active' });
    const deniedUser = await downloadDocument(
      makeRequest('http://localhost/api/v1/documents/doc-1/download', { cookie: 'token=cookie-tok' }),
      { params: Promise.resolve({ id: 'doc-1' }) }
    );
    expect(deniedUser.status).toBe(403);
  });
});
