import { hasValidFileSignature } from '@/lib/file-signature';

const mockDb: any = {
  user: { findUnique: jest.fn() },
  inquiry: { findUnique: jest.fn(), update: jest.fn() },
  leadAssignment: { findFirst: jest.fn(), update: jest.fn(), create: jest.fn() },
  $transaction: jest.fn(async (fn: any) => fn(mockDb)),
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/audit', () => ({ logLeadAction: jest.fn().mockResolvedValue(undefined) }));
jest.mock('@/lib/notifications/dispatch', () => ({ notifyUser: jest.fn().mockResolvedValue(undefined) }));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { POST as assignLead } from '@/app/api/v1/admin/leads/assign/route';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Blocker Fixes (I21, I38)', () => {
  test('I38: hasValidFileSignature validates JPEG/PNG/PDF magic bytes and rejects spoofed files', () => {
    expect(hasValidFileSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg')).toBe(true);
    expect(hasValidFileSignature(Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]), 'application/pdf')).toBe(true);
    expect(
      hasValidFileSignature(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        'image/png'
      )
    ).toBe(true);
    // Spoofed executable/HTML claiming to be JPEG or PDF
    expect(hasValidFileSignature(Buffer.from('<html>evil</html>'), 'image/jpeg')).toBe(false);
    expect(hasValidFileSignature(Buffer.from('<html>evil</html>'), 'application/pdf')).toBe(false);
  });

  test('I21: lead reassignment runs inside a single $transaction and updates old/new/inquiry', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique
      .mockResolvedValueOnce({ id: 'admin-1', role: 'ADMIN', status: 'active' })
      .mockResolvedValueOnce({ id: 'agent-2', role: 'AGENT', firstName: 'New', lastName: 'Agent' });
    mockDb.inquiry.findUnique.mockResolvedValue({
      id: 'inq-1',
      user: { firstName: 'Buyer', lastName: 'One' },
      property: { title: 'Villa' },
    });
    mockDb.leadAssignment.findFirst.mockResolvedValue({ id: 'old-1', agentId: 'agent-1' });
    mockDb.leadAssignment.update.mockResolvedValue({ id: 'old-1', status: 'reassigned' });
    mockDb.leadAssignment.create.mockResolvedValue({ id: 'new-1', agentId: 'agent-2', status: 'active' });
    mockDb.inquiry.update.mockResolvedValue({ id: 'inq-1', assignedAgentId: 'agent-2' });

    const res = await assignLead(
      makeRequest('http://localhost/api/v1/admin/leads/assign', {
        method: 'POST',
        token: 'tok',
        body: { inquiryId: 'inq-1', agentId: 'agent-2', notes: 'Reassign' },
      })
    );
    expect(res.status).toBe(201);
    expect(mockDb.$transaction).toHaveBeenCalledTimes(1);
    expect(mockDb.leadAssignment.update).toHaveBeenCalledWith({
      where: { id: 'old-1' },
      data: { status: 'reassigned' },
    });
    expect(mockDb.leadAssignment.create).toHaveBeenCalled();
    expect(mockDb.inquiry.update).toHaveBeenCalledWith({
      where: { id: 'inq-1' },
      data: { assignedAgentId: 'agent-2', isConnected: true },
    });
  });
});
