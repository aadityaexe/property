const mockDb = {
  user: { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn() },
  property: { findFirst: jest.fn(), findMany: jest.fn(), count: jest.fn(), update: jest.fn() },
  tourBooking: { create: jest.fn() },
  leadAssignment: { findMany: jest.fn(), count: jest.fn() },
  contactRequest: { create: jest.fn() },
  surveyTask: { findFirst: jest.fn(), update: jest.fn() },
  notification: { create: jest.fn(), createMany: jest.fn() },
  chatConversation: { findMany: jest.fn(), create: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/rate-limit', () => ({
  rateLimit: jest.fn().mockResolvedValue({ success: true, headers: {} }),
}));
jest.mock('@/lib/notifications/dispatch', () => ({
  notifyUser: jest.fn().mockResolvedValue(undefined),
}));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { getProperties } from '@/lib/services/property.service';
import { POST as postSavedProperty } from '@/app/api/v1/user/saved-properties/route';
import { POST as postTour } from '@/app/api/v1/tours/route';
import { GET as getAgentLeads } from '@/app/api/v1/agent/leads/route';
import { POST as postContact } from '@/app/api/v1/contact/route';
import { PUT as putSurveyTask } from '@/app/api/v1/surveyor/tasks/[id]/route';
import { POST as postAdminNotification } from '@/app/api/v1/admin/notifications/route';
import { POST as postChatInitiate } from '@/app/api/v1/chat/initiate/route';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Stage 5 User Flows', () => {
  test('I31: getProperties selects safetyRating and uses deterministic tie-breaker', async () => {
    mockDb.property.findMany.mockResolvedValue([]);
    mockDb.property.count.mockResolvedValue(0);
    await getProperties({});
    const call = mockDb.property.findMany.mock.calls[0][0];
    expect(call.select.safetyRating).toBe(true);
    expect(call.orderBy).toEqual([{ createdAt: 'desc' }, { id: 'desc' }]);
  });

  test('I32: saved-properties rejects unpublished properties', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue(null);

    const res = await postSavedProperty(
      makeRequest('http://localhost/api/v1/user/saved-properties', {
        method: 'POST',
        token: 'tok',
        body: { propertyId: 'pending-prop' },
      })
    );
    expect(res.status).toBe(404);
  });

  test('I33/A6: renters can book tours and property visibility is checked before create', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'r-1', role: 'RENTER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'r-1', role: 'RENTER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue(null);

    const res = await postTour(
      makeRequest('http://localhost/api/v1/tours', {
        method: 'POST',
        token: 'tok',
        body: { propertyId: 'hidden-1', date: '2027-01-10', time: '10:00' },
      })
    );
    expect(res.status).toBe(404);
    expect(mockDb.tourBooking.create).not.toHaveBeenCalled();
  });

  test('I21: agent leads applies status query filter', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'a-1', role: 'AGENT' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'a-1', role: 'AGENT', status: 'active' });
    mockDb.leadAssignment.findMany.mockResolvedValue([]);
    mockDb.leadAssignment.count.mockResolvedValue(0);

    await getAgentLeads(makeRequest('http://localhost/api/v1/agent/leads?status=qualified', { token: 'tok' }));
    expect(mockDb.leadAssignment.findMany.mock.calls[0][0].where.inquiry).toEqual({ leadStatus: 'qualified' });
  });

  test('I22/A10: contact allows optional phone when email is valid and saves subject', async () => {
    mockDb.contactRequest.create.mockResolvedValue({ id: 'c-1' });
    const res = await postContact(
      makeRequest('http://localhost/api/v1/contact', {
        method: 'POST',
        body: { name: 'Ravi', email: 'ravi@example.com', subject: 'Plot inquiry', message: 'Call back' },
      })
    );
    expect(res.status).toBe(200);
    expect(mockDb.contactRequest.create.mock.calls[0][0].data.message).toBe('[Plot inquiry] Call back');
  });

  test('I26/A6: surveyor cannot self-rate and reopening clears completedAt', async () => {
    mockVerifyToken.mockReturnValue({ userId: 's-1', role: 'SURVEYOR' });
    mockDb.user.findUnique.mockResolvedValue({ id: 's-1', role: 'SURVEYOR', status: 'active' });
    mockDb.surveyTask.findFirst.mockResolvedValue({ id: 't-1', surveyorId: 's-1' });
    mockDb.surveyTask.update.mockResolvedValue({ id: 't-1', propertyId: null });

    const res = await putSurveyTask(
      makeRequest('http://localhost/api/v1/surveyor/tasks/t-1', {
        method: 'PUT',
        token: 'tok',
        body: { status: 'in_progress', rating: 5 },
      }),
      { params: Promise.resolve({ id: 't-1' }) }
    );
    expect(res.status).toBe(200);
    const data = mockDb.surveyTask.update.mock.calls[0][0].data;
    expect(data.rating).toBeUndefined();
    expect(data.completedAt).toBeNull();
  });

  test('I23: admin broadcast writes isRead: false instead of read: false', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'admin-1', role: 'ADMIN' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'admin-1', role: 'ADMIN', status: 'active' });
    mockDb.user.findMany.mockResolvedValue([{ id: 'u-1' }, { id: 'u-2' }]);
    mockDb.notification.createMany.mockResolvedValue({ count: 2 });

    const res = await postAdminNotification(
      makeRequest('http://localhost/api/v1/admin/notifications', {
        method: 'POST',
        token: 'tok',
        body: { userId: 'all', title: 'Hi', message: 'World' },
      })
    );
    expect(res.status).toBe(200);
    const items = mockDb.notification.createMany.mock.calls[0][0].data;
    expect(items[0].isRead).toBe(false);
    expect(items[0].read).toBeUndefined();
  });

  test('I28: chat initiate normalizes targetRole to uppercase AppRole', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.user.findFirst.mockResolvedValue({ id: 'admin-1', role: 'ADMIN' });
    mockDb.chatConversation.findMany.mockResolvedValue([]);
    mockDb.chatConversation.create.mockResolvedValue({ id: 'conv-1' });

    const res = await postChatInitiate(
      makeRequest('http://localhost/api/v1/chat/initiate', {
        method: 'POST',
        token: 'tok',
        body: { targetRole: 'admin' },
      })
    );
    expect(res.status).toBe(201);
    expect(mockDb.user.findFirst.mock.calls[0][0].where.role).toBe('ADMIN');
  });
});
