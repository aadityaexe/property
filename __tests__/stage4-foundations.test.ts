const mockDb = {
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  profile: { upsert: jest.fn() },
  otpVerification: { findFirst: jest.fn(), deleteMany: jest.fn() },
  property: { findFirst: jest.fn(), update: jest.fn() },
  case: { findUnique: jest.fn() },
};

jest.mock('@/lib/db', () => ({ __esModule: true, default: mockDb, db: mockDb }));
jest.mock('@/lib/rate-limit', () => ({
  rateLimit: jest.fn().mockResolvedValue({ success: true, headers: {} }),
  applySlowDown: jest.fn().mockResolvedValue(undefined),
}));
const mockVerifyToken = jest.fn();
jest.mock('@/lib/auth', () => ({
  hashPassword: jest.fn().mockResolvedValue('hashed-pw'),
  comparePassword: jest.fn().mockResolvedValue(true),
  generateToken: jest.fn().mockReturnValue('mock-jwt'),
  extractTokenFromHeader: (h: string | null) => (h?.startsWith('Bearer ') ? h.slice(7) : null),
  verifyToken: (...args: any[]) => mockVerifyToken(...args),
}));

import { makeRequest } from './helpers/fixtures';
import { POST as registerPost } from '@/app/api/v1/auth/register/route';
import { POST as loginPost } from '@/app/api/v1/auth/login/route';
import { POST as verifyOtpPost } from '@/app/api/v1/auth/verify-otp/route';
import { POST as resetPasswordPost } from '@/app/api/v1/auth/reset-password/route';
import { PUT as profilePut } from '@/app/api/v1/user/profile/route';
import { PUT as putUserProperty } from '@/app/api/v1/user/properties/[id]/route';
import { sendMail } from '@/lib/mailer';
import { encryptBankDetails } from '@/lib/encryption';
import { PropertyWorkflowService } from '@/lib/services/property-workflow.service';

const originalEnv = process.env;

beforeEach(() => {
  jest.clearAllMocks();
  process.env = { ...originalEnv };
});

afterAll(() => {
  process.env = originalEnv;
});

describe('Stage 4 Foundations', () => {
  test('I16: register normalizes email, stores phone, enforces 8+ char password, forces USER role', async () => {
    const weakRes = await registerPost(
      makeRequest('http://localhost/api/v1/auth/register', {
        method: 'POST',
        body: { email: 'Test@Example.com', password: 'short' },
      })
    );
    expect(weakRes.status).toBe(400);

    mockDb.user.findUnique.mockResolvedValue(null);
    mockDb.user.create.mockResolvedValue({
      id: 'u-1',
      email: 'test@example.com',
      phone: '9876543210',
      firstName: 'Test',
      lastName: 'User',
      role: 'USER',
    });

    const okRes = await registerPost(
      makeRequest('http://localhost/api/v1/auth/register', {
        method: 'POST',
        body: {
          email: 'Test@Example.com ',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          phone: '9876543210',
          role: 'ADMIN',
        },
      })
    );
    expect(okRes.status).toBe(201);
    const createdData = mockDb.user.create.mock.calls[0][0].data;
    expect(createdData.email).toBe('test@example.com');
    expect(createdData.phone).toBe('9876543210');
    expect(createdData.role).toBe('USER');
  });

  test('I43/A12: login blocks privileged demo accounts in production', async () => {
    Object.assign(process.env, { NODE_ENV: 'production' });
    delete process.env.ALLOW_DEMO_LOGINS;

    const res = await loginPost(
      makeRequest('http://localhost/api/v1/auth/login', {
        method: 'POST',
        body: { email: 'admin@rajrealestate.com', password: 'anything' },
      })
    );
    expect(res.status).toBe(403);
    expect(mockDb.user.findUnique).not.toHaveBeenCalled();
  });

  test('I15: verify-otp and reset-password reject concurrent replays via atomic count check', async () => {
    mockDb.otpVerification.findFirst.mockResolvedValue({ id: 'otp-1' });
    mockDb.otpVerification.deleteMany.mockResolvedValue({ count: 0 });

    const otpRes = await verifyOtpPost(
      makeRequest('http://localhost/api/v1/auth/verify-otp', {
        method: 'POST',
        body: { email: 'u@example.com', code: '123456' },
      })
    );
    expect(otpRes.status).toBe(400);

    mockDb.user.findFirst.mockResolvedValue({ id: 'u-1' });
    mockDb.user.updateMany.mockResolvedValue({ count: 0 });

    const resetRes = await resetPasswordPost(
      makeRequest('http://localhost/api/v1/auth/reset-password', {
        method: 'POST',
        body: { token: 'tok-1', newPassword: 'NewPassword1!' },
      })
    );
    expect(resetRes.status).toBe(400);
  });

  test('I24: mailer refuses silent test fallback in production when SMTP is missing', async () => {
    Object.assign(process.env, { NODE_ENV: 'production' });
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    await expect(
      sendMail({ to: 'u@example.com', subject: 'Test', html: '<p>Hi</p>' })
    ).rejects.toThrow(/SMTP is not configured/);
  });

  test('I17: profile PUT preserves omitted bankDetails and returns decrypted DTO', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'u-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'u-1', role: 'USER', status: 'active' });
    mockDb.user.update.mockResolvedValue({ id: 'u-1', firstName: 'NewName', email: 'u@example.com', role: 'USER' });

    const existingEncrypted = encryptBankDetails('HDFC0001234');
    mockDb.profile.upsert.mockResolvedValue({ userId: 'u-1', bankDetails: existingEncrypted });

    const res = await profilePut(
      makeRequest('http://localhost/api/v1/user/profile', {
        method: 'PUT',
        token: 'tok',
        body: { firstName: 'NewName' },
      })
    );
    expect(res.status).toBe(200);
    expect(mockDb.profile.upsert.mock.calls[0][0].update.bankDetails).toBeUndefined();
    const json = await res.json();
    expect(json.data.profile.bankDetails).toBe('HDFC0001234');
  });

  test('A3/T08: editing price of an approved property triggers re-review', async () => {
    mockVerifyToken.mockReturnValue({ userId: 'owner-1', role: 'USER' });
    mockDb.user.findUnique.mockResolvedValue({ id: 'owner-1', role: 'USER', status: 'active' });
    mockDb.property.findFirst.mockResolvedValue({
      id: 'p-1',
      ownerId: 'owner-1',
      status: 'approved',
      title: 'Plot',
      location: 'Jaipur',
      price: 1000000,
      imageUrl: 'https://res.cloudinary.com/demo/a.jpg',
      imageUrls: [],
    });
    mockDb.property.update.mockResolvedValue({ id: 'p-1', status: 'pending' });

    const res = await putUserProperty(
      makeRequest('http://localhost/api/v1/user/properties/p-1', {
        method: 'PUT',
        token: 'tok',
        body: { price: 1500000 },
      }),
      { params: Promise.resolve({ id: 'p-1' }) }
    );
    expect(res.status).toBe(200);
    expect(mockDb.property.update.mock.calls[0][0].data).toMatchObject({
      status: 'pending',
      isVerified: false,
      verifiedBadge: false,
    });
  });

  test('I19/I20/A3: syncPropertyWithCase uses tx client and preserves published status on CLOSED', async () => {
    const fakeTx = {
      case: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'c-1',
          propertyId: 'p-1',
          status: 'CLOSED',
          property: {
            id: 'p-1',
            status: 'approved',
            isVerified: true,
            publishedAt: new Date('2026-01-01'),
            documents: [{ id: 'd-1' }],
            imageUrl: 'https://res.cloudinary.com/demo/a.jpg',
            location: 'Jaipur',
            price: 1000000,
          },
        }),
      },
      property: {
        update: jest.fn().mockResolvedValue({}),
      },
    };

    await PropertyWorkflowService.syncPropertyWithCase('c-1', fakeTx);
    expect(mockDb.case.findUnique).not.toHaveBeenCalled();
    expect(fakeTx.case.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'c-1' } }));
    expect(fakeTx.property.update.mock.calls[0][0].data.status).toBe('approved');
    expect(fakeTx.property.update.mock.calls[0][0].data.isVerified).toBe(true);
  });
});
