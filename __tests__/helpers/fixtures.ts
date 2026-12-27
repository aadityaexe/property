import { NextRequest } from 'next/server';

/**
 * All 14 canonical Prisma Role enum values.
 */
export const ALL_APP_ROLES = [
  'USER',
  'BUYER',
  'SELLER',
  'RENTER',
  'AGENT',
  'SURVEYOR',
  'GOVERNMENT',
  'ADMIN',
  'LEAD_EXECUTIVE',
  'TEAM_LEADER',
  'VERIFICATION_EXECUTIVE',
  'QUALITY_CHECK',
  'AREA_MANAGER',
  'STATE_HEAD',
] as const;

export type TestAppRole = (typeof ALL_APP_ROLES)[number];

/**
 * Guards against accidentally running destructive test/fixture operations
 * against a production or non-allowlisted database.
 */
export function assertTestDatabaseUrl(url: string | undefined): void {
  if (!url) {
    throw new Error('TEST_DATABASE_URL is not set. Refusing to run DB tests.');
  }
  const lower = url.toLowerCase();
  const isSafe =
    lower.includes('test') ||
    lower.includes('localhost') ||
    lower.includes('127.0.0.1');
  if (!isSafe) {
    throw new Error(
      'Refusing to run test fixture cleanup against a non-test database URL.'
    );
  }
}

export function makeUserFixture(role: TestAppRole, suffix = '1') {
  const id = `00000000000000000000${role.slice(0, 2).toLowerCase()}${suffix.padStart(2, '0')}`.slice(0, 24).replace(/[^a-f0-9]/g, 'a');
  return {
    id,
    email: `${role.toLowerCase()}.${suffix}@test.bharatbhoomi.local`,
    firstName: role.charAt(0) + role.slice(1).toLowerCase(),
    lastName: `User${suffix}`,
    role,
    status: 'ACTIVE',
    sessionVersion: 0,
  };
}

export function makePropertyFixture(
  overrides: Partial<{
    id: string;
    ownerId: string;
    status: string;
    title: string;
    location: string;
    price: number;
    listingType: string;
    purpose: string;
    isVerified: boolean;
  }> = {}
) {
  return {
    id: overrides.id ?? '507f1f77bcf86cd799439011',
    ownerId: overrides.ownerId ?? '507f1f77bcf86cd799439012',
    status: overrides.status ?? 'approved',
    title: overrides.title ?? 'Test Residential Plot',
    location: overrides.location ?? 'Jaipur, Rajasthan',
    price: overrides.price ?? 2500000,
    listingType: overrides.listingType ?? 'land',
    purpose: overrides.purpose ?? 'sale',
    beds: 0,
    baths: 0,
    area: 1200,
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    imageUrls: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
    isVerified: overrides.isVerified ?? true,
    verifiedBadge: overrides.isVerified ?? true,
    trustScore: 80,
    riskLevel: 'LOW',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };
}

export function makeRequest(
  url: string,
  opts: {
    method?: string;
    body?: unknown;
    token?: string;
    cookie?: string;
    headers?: Record<string, string>;
  } = {}
): NextRequest {
  const headers: Record<string, string> = { ...(opts.headers || {}) };
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.token) headers['authorization'] = `Bearer ${opts.token}`;
  if (opts.cookie) headers['cookie'] = opts.cookie;

  return new NextRequest(url, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
}

export function createMockMailer() {
  const sent: Array<{ to: string; subject: string; html?: string }> = [];
  return {
    sent,
    sendMail: jest.fn(async (msg: { to: string; subject: string; html?: string }) => {
      sent.push(msg);
      return { messageId: `mock-${sent.length}` };
    }),
    reset: () => {
      sent.length = 0;
    },
  };
}
