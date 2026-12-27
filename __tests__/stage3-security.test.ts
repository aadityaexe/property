import { hasPermission, PERMISSIONS } from '@/lib/permissions';
import { getDashboardPath } from '@/components/dashboard-shell';

const mockDb = {
  user: { findUnique: jest.fn(), update: jest.fn() },
  permission: { findUnique: jest.fn() },
  followUp: { findMany: jest.fn(), count: jest.fn(), create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  inquiry: { findUnique: jest.fn(), deleteMany: jest.fn() },
  case: { findUnique: jest.fn() },
  document: { create: jest.fn(), findMany: jest.fn(), count: jest.fn(), deleteMany: jest.fn() },
  property: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn(), delete: jest.fn() },
  surveyTask: { findFirst: jest.fn(), deleteMany: jest.fn() },
  commissionRecord: { deleteMany: jest.fn() },
  tourBooking: { deleteMany: jest.fn() },
  govtServiceRequest: { deleteMany: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/audit', () => ({
  logAction: jest.fn().mockResolvedValue(undefined),
  logUserAction: jest.fn().mockResolvedValue(undefined),
  logLeadAction: jest.fn().mockResolvedValue(undefined),
  logPropertyAction: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('@/lib/services/case-transfer.service', () => ({
  CaseTransferService: { getTimeline: jest.fn().mockResolvedValue([]) },
}));

const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { requireAuth, getUserPermissions } from '@/lib/api-auth';
import { GET as getFollowUps, POST as postFollowUp, PUT as putFollowUp } from '@/app/api/v1/follow-ups/route';
import { PATCH as patchAdminUser } from '@/app/api/v1/admin/users/[id]/route';
import { GET as getCaseById } from '@/app/api/v1/cases/[id]/route';
import { GET as getCaseTimeline } from '@/app/api/v1/cases/[id]/timeline/route';
import { POST as postDocument } from '@/app/api/v1/documents/route';
import { POST as postLeadNote } from '@/app/api/v1/admin/leads/[id]/notes/route';
import { POST as postLeadFollowUp } from '@/app/api/v1/admin/leads/[id]/follow-ups/route';
import { DELETE as deleteUserProperty } from '@/app/api/v1/user/properties/[id]/route';
import { DELETE as deleteAgentListing } from '@/app/api/v1/agent/listings/[id]/route';
import { DELETE as deleteAdminProperty } from '@/app/api/v1/admin/properties/route';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Stage 3 Security Fixes', () => {
  test('I01: requireAuth denies suspended user and mismatched sessionVersion, syncs DB role', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'ADMIN', sv: 1 });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'suspended', sessionVersion: 1 });
    const res1 = await requireAuth(makeRequest('http://localhost/x', { token: 'tok' }));
    expect((res1 as Response).status).toBe(401);

    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active', sessionVersion: 2 });
    const res2 = await requireAuth(makeRequest('http://localhost/x', { token: 'tok' }));
    expect((res2 as Response).status).toBe(401);

    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active', sessionVersion: 1 });
    const res3 = await requireAuth(makeRequest('http://localhost/x', { token: 'tok' }));
    expect('user' in res3).toBe(true);
    if ('user' in res3) expect(res3.user.role).toBe('USER');
  });

  test('I03: hasPermission denies explicit empty override and getUserPermissions fails closed', async () => {
    expect(hasPermission('AGENT', null, PERMISSIONS.LEADS_VIEW_ASSIGNED)).toBe(true);
    expect(hasPermission('AGENT', undefined, PERMISSIONS.LEADS_VIEW_ASSIGNED)).toBe(true);
    expect(hasPermission('AGENT', [], PERMISSIONS.LEADS_VIEW_ASSIGNED)).toBe(false);
    expect(hasPermission('ADMIN', [], PERMISSIONS.USERS_MANAGE)).toBe(true);

    mockDb.permission.findUnique.mockRejectedValue(new Error('DB down'));
    expect(await getUserPermissions('u-1')).toEqual([]);
  });

  test('I02: uppercase AGENT is scoped on follow-ups GET/POST/PUT', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'agent-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'agent-1', role: 'AGENT', status: 'active' });
    mockDb.followUp.findMany.mockResolvedValue([]);
    mockDb.followUp.count.mockResolvedValue(0);

    await getFollowUps(makeRequest('http://localhost/api/v1/follow-ups', { token: 'tok' }));
    expect(mockDb.followUp.findMany.mock.calls[0][0].where.assignedToId).toBe('agent-1');

    mockDb.inquiry.findUnique.mockResolvedValue({ id: 'inq-1', assignedAgentId: 'agent-2', agentId: 'agent-2' });
    const postRes = await postFollowUp(
      makeRequest('http://localhost/api/v1/follow-ups', {
        method: 'POST',
        token: 'tok',
        body: { inquiryId: 'inq-1', scheduledAt: '2027-01-01T10:00:00Z' },
      })
    );
    expect(postRes.status).toBe(403);

    mockDb.followUp.findUnique.mockResolvedValue({ id: 'f-1', assignedToId: 'agent-2', status: 'pending' });
    const putRes = await putFollowUp(
      makeRequest('http://localhost/api/v1/follow-ups', {
        method: 'PUT',
        token: 'tok',
        body: { id: 'f-1', status: 'completed' },
      })
    );
    expect(putRes.status).toBe(403);
  });

  test('I14: admin user PATCH accepts uppercase AppRole, blocks self-lockout; getDashboardPath handles casing', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });

    const selfSuspend = await patchAdminUser(
      makeRequest('http://localhost/api/v1/admin/users/admin-1', {
        method: 'PATCH',
        token: 'tok',
        body: { status: 'suspended' },
      }),
      { params: Promise.resolve({ id: 'admin-1' }) }
    );
    expect(selfSuspend.status).toBe(400);

    mockDb.user.update.mockResolvedValue({ id: 'u-2', role: 'SURVEYOR', status: 'active' });
    const okRes = await patchAdminUser(
      makeRequest('http://localhost/api/v1/admin/users/u-2', {
        method: 'PATCH',
        token: 'tok',
        body: { role: 'SURVEYOR' },
      }),
      { params: Promise.resolve({ id: 'u-2' }) }
    );
    expect(okRes.status).toBe(200);
    expect(mockDb.user.update.mock.calls[0][0].data.role).toBe('SURVEYOR');

    expect(getDashboardPath('AGENT' as any)).toBe('/dashboard/agent');
    expect(getDashboardPath('USER' as any)).toBe('/dashboard/user');
    expect(getDashboardPath('ADMIN' as any)).toBe('/dashboard/admin');
    expect(getDashboardPath('STATE_HEAD' as any)).toBe('/dashboard/cases');
  });

  test('I06: case detail and timeline deny unrelated callers', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'stranger-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'stranger-1', role: 'USER', status: 'active' });
    mockDb.case.findUnique.mockResolvedValue({
      id: 'c-1',
      createdBy: 'owner-1',
      currentAssignee: 'staff-1',
      transfers: [{ fromUserId: 'owner-1', toUserId: 'staff-1' }],
    });

    const detailRes = await getCaseById(makeRequest('http://localhost/api/v1/cases/c-1', { token: 'tok' }), {
      params: Promise.resolve({ id: 'c-1' }),
    });
    expect(detailRes.status).toBe(403);

    const timelineRes = await getCaseTimeline(
      makeRequest('http://localhost/api/v1/cases/c-1/timeline', { token: 'tok' }),
      { params: Promise.resolve({ id: 'c-1' }) }
    );
    expect(timelineRes.status).toBe(403);
  });

  test('I07: POST /api/v1/documents checks property ownership or surveyor assignment', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-2', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-2', role: 'USER', status: 'active' });
    mockDb.property.findUnique.mockResolvedValue({ id: 'p-1', ownerId: 'owner-1' });

    const denyRes = await postDocument(
      makeRequest('http://localhost/api/v1/documents', {
        method: 'POST',
        token: 'tok',
        body: { title: 'Deed', url: 'https://res.cloudinary.com/demo/d.pdf', type: 'deed', propertyId: 'p-1' },
      })
    );
    expect(denyRes.status).toBe(403);
    expect(mockDb.document.create).not.toHaveBeenCalled();

    mockVerifyToken.mockReturnValue({ userId: 'surv-1', role: 'SURVEYOR' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'surv-1', role: 'SURVEYOR', status: 'active' });
    mockDb.surveyTask.findFirst.mockResolvedValue({ id: 'task-1' });
    mockDb.document.create.mockResolvedValue({ id: 'doc-1' });

    const allowRes = await postDocument(
      makeRequest('http://localhost/api/v1/documents', {
        method: 'POST',
        token: 'tok',
        body: { title: 'Survey Report', url: 'https://res.cloudinary.com/demo/r.pdf', type: 'survey', propertyId: 'p-1' },
      })
    );
    expect(allowRes.status).toBe(201);
  });

  test('I09: cross-agent lead notes and follow-ups return 403', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'agent-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'agent-1', role: 'AGENT', status: 'active' });
    mockDb.inquiry.findUnique.mockResolvedValue({ id: 'lead-1', assignedAgentId: 'agent-2', agentId: 'agent-2' });

    const noteRes = await postLeadNote(
      makeRequest('http://localhost/api/v1/admin/leads/lead-1/notes', {
        method: 'POST',
        token: 'tok',
        body: { notes: 'Snooping' },
      }),
      { params: Promise.resolve({ id: 'lead-1' }) }
    );
    expect(noteRes.status).toBe(403);

    const fuRes = await postLeadFollowUp(
      makeRequest('http://localhost/api/v1/admin/leads/lead-1/follow-ups', {
        method: 'POST',
        token: 'tok',
        body: { type: 'call', scheduledAt: '2027-01-01T10:00:00Z' },
      }),
      { params: Promise.resolve({ id: 'lead-1' }) }
    );
    expect(fuRes.status).toBe(403);
  });

  test('I12: property DELETE endpoints archive instead of hard deleting', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'owner-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'owner-1', role: 'USER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue({ id: 'p-1', ownerId: 'owner-1' });
    mockDb.property.update.mockResolvedValue({ id: 'p-1', status: 'archived' });

    const r1 = await deleteUserProperty(
      makeRequest('http://localhost/api/v1/user/properties/p-1', { method: 'DELETE', token: 'tok' }),
      { params: Promise.resolve({ id: 'p-1' }) }
    );
    expect(r1.status).toBe(200);
    expect(mockDb.property.delete).not.toHaveBeenCalled();
    expect(mockDb.inquiry.deleteMany).not.toHaveBeenCalled();

    mockVerifyToken.mockReturnValue({ userId: 'agent-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'agent-1', role: 'AGENT', status: 'active' });
    const r2 = await deleteAgentListing(
      makeRequest('http://localhost/api/v1/agent/listings/p-1', { method: 'DELETE', token: 'tok' }),
      { params: Promise.resolve({ id: 'p-1' }) }
    );
    expect(r2.status).toBe(200);
    expect(mockDb.property.delete).not.toHaveBeenCalled();

    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.property.findUnique.mockResolvedValue({ id: 'p-1' });
    const r3 = await deleteAdminProperty(
      makeRequest('http://localhost/api/v1/admin/properties', {
        method: 'DELETE',
        token: 'tok',
        body: { id: 'p-1' },
      })
    );
    expect(r3.status).toBe(200);
    expect(mockDb.property.delete).not.toHaveBeenCalled();
    expect(mockDb.inquiry.deleteMany).not.toHaveBeenCalled();
  });
});
