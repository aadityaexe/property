import {
  ALL_APP_ROLES,
  assertTestDatabaseUrl,
  createMockMailer,
  makePropertyFixture,
  makeRequest,
  makeUserFixture,
} from './helpers/fixtures';

describe('T01 Test Harness Smoke Tests', () => {
  test('contains all 14 canonical AppRole values', () => {
    expect(ALL_APP_ROLES).toHaveLength(14);
    expect(ALL_APP_ROLES).toContain('USER');
    expect(ALL_APP_ROLES).toContain('ADMIN');
    expect(ALL_APP_ROLES).toContain('STATE_HEAD');
    expect(ALL_APP_ROLES).not.toContain('TEAM');
  });

  test('assertTestDatabaseUrl rejects missing and non-test URLs', () => {
    expect(() => assertTestDatabaseUrl(undefined)).toThrow();
    expect(() => assertTestDatabaseUrl('mongodb+srv://prod-cluster.mongodb.net/bharat')).toThrow();
    expect(() => assertTestDatabaseUrl('mongodb://localhost:27017/bharat_test')).not.toThrow();
    expect(() => assertTestDatabaseUrl('mongodb://127.0.0.1:27017/testdb')).not.toThrow();
  });

  test('user/property/request/mailer fixtures produce valid shapes', async () => {
    const user = makeUserFixture('AGENT', '1');
    expect(user.role).toBe('AGENT');
    expect(user.email).toContain('@test.bharatbhoomi.local');

    const prop = makePropertyFixture({ ownerId: user.id, status: 'pending' });
    expect(prop.status).toBe('pending');
    expect(prop.ownerId).toBe(user.id);

    const req = makeRequest('http://localhost/api/v1/test', {
      method: 'POST',
      token: 'abc',
      body: { ok: true },
    });
    expect(req.headers.get('authorization')).toBe('Bearer abc');
    expect(await req.json()).toEqual({ ok: true });

    const mailer = createMockMailer();
    await mailer.sendMail({ to: user.email, subject: 'Test' });
    expect(mailer.sent).toHaveLength(1);
    mailer.reset();
    expect(mailer.sent).toHaveLength(0);
  });
});
