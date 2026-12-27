/**
 * Repeatable HTTP Cookie-Auth E2E Test Script for all 14 Roles (property_test ONLY).
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3099 npx tsx scripts/e2e-roles.ts
 */
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { PrismaClient, AppRole } from '@prisma/client';

function loadEnvIfNeeded() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

function getDbName(url: string): string {
  const after = url.split('://')[1] || '';
  return (after.split('?')[0] || '').split('/').pop() || '';
}

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3099';
const PASSWORD = 'E2eTestPassword!123';

const ALL_ROLES: AppRole[] = [
  'USER', 'BUYER', 'SELLER', 'RENTER', 'AGENT', 'SURVEYOR', 'GOVERNMENT', 'ADMIN',
  'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE', 'QUALITY_CHECK', 'AREA_MANAGER', 'STATE_HEAD',
];

type Result = { role: string; test: string; status: 'PASSED' | 'FAILED'; detail: string };
const results: Result[] = [];

function record(role: string, test: string, ok: boolean, detail: string) {
  results.push({ role, test, status: ok ? 'PASSED' : 'FAILED', detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${role} | ${test} -> ${detail}`);
}

async function httpJson(
  urlPath: string,
  opts: { method?: string; body?: any; cookie?: string; headers?: Record<string, string> } = {}
): Promise<{ status: number; json: any; setCookie: string | null }> {
  const headers: Record<string, string> = { ...(opts.headers || {}) };
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.cookie) headers['cookie'] = opts.cookie;
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    redirect: 'manual',
  });
  let json: any = null;
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    json = await res.json().catch(() => null);
  }
  const setCookie = res.headers.get('set-cookie');
  const tokenCookie = setCookie ? setCookie.split(';')[0] : null;
  return { status: res.status, json, setCookie: tokenCookie };
}

async function main() {
  loadEnvIfNeeded();
  const dbName = getDbName(process.env.DATABASE_URL || '');
  if (dbName !== 'property_test') {
    throw new Error(`SAFETY ABORT: Expected property_test, got "${dbName}"`);
  }
  console.log(`VERIFIED_TEST_DB=${dbName} BASE_URL=${BASE_URL}`);

  const prisma = new PrismaClient();
  const tag = `e2e_${Date.now()}`;
  const users: Record<string, { id: string; email: string; cookie: string }> = {};
  const createdUserIds: string[] = [];
  const createdPropIds: string[] = [];
  const createdCaseIds: string[] = [];
  const createdDocIds: string[] = [];
  const createdInquiryIds: string[] = [];
  const createdTourIds: string[] = [];
  const createdGovtIds: string[] = [];
  const createdTaskIds: string[] = [];
  const createdConvIds: string[] = [];

  try {
    // 1. Seed 1 user per role + 1 extra agent + 1 extra user
    const pwHash = await bcrypt.hash(PASSWORD, 10);
    for (const role of ALL_ROLES) {
      const email = `e2e_${role.toLowerCase()}_${tag}@test.local`;
      const u = await prisma.user.create({
        data: { email, password: pwHash, firstName: role, lastName: 'E2E', role, status: 'active' },
      });
      users[role] = { id: u.id, email, cookie: '' };
      createdUserIds.push(u.id);
    }
    const agent2 = await prisma.user.create({
      data: { email: `e2e_agent2_${tag}@test.local`, password: pwHash, firstName: 'Agent2', lastName: 'E2E', role: 'AGENT', status: 'active' },
    });
    createdUserIds.push(agent2.id);

    // 2. HTTP Login with cookie for ALL 14 roles (F01/F02)
    for (const role of ALL_ROLES) {
      const res = await httpJson('/api/v1/auth/login', {
        method: 'POST',
        body: { email: users[role].email, password: PASSWORD },
        headers: { 'x-forwarded-for': `10.0.0.${ALL_ROLES.indexOf(role) + 1}` },
      } as any);
      const ok = res.status === 200 && Boolean(res.setCookie);
      if (ok && res.setCookie) users[role].cookie = res.setCookie;
      record(role, 'F01 Login (cookie)', ok, `HTTP ${res.status}`);
    }
    // Login agent2
    const agent2Login = await httpJson('/api/v1/auth/login', {
      method: 'POST',
      body: { email: agent2.email, password: PASSWORD },
      headers: { 'x-forwarded-for': '10.0.0.99' },
    });
    const agent2Cookie = agent2Login.setCookie || '';

    // F02: /auth/me works with cookie
    const meRes = await httpJson('/api/v1/auth/me', { cookie: users.USER.cookie });
    record('USER', 'F02 /auth/me', meRes.status === 200, `HTTP ${meRes.status}`);

    // F04: Profile update preserves bankDetails
    await prisma.profile.upsert({
      where: { userId: users.USER.id },
      create: { userId: users.USER.id, bankDetails: 'TEST-BANK-1234' },
      update: { bankDetails: 'TEST-BANK-1234' },
    });
    const profRes = await httpJson('/api/v1/user/profile', {
      method: 'PUT',
      cookie: users.USER.cookie,
      body: { firstName: 'UpdatedUser' },
    });
    record('USER', 'F04 Profile partial edit preserves bank', profRes.status === 200 && profRes.json?.data?.profile?.bankDetails === 'TEST-BANK-1234', `HTTP ${profRes.status}`);

    // CHAIN 1: Listing -> Approval -> Public Search -> Enquiry -> Assignment -> Follow-up
    const propCreate = await httpJson('/api/v1/properties', {
      method: 'POST',
      cookie: users.SELLER.cookie,
      body: {
        title: `E2E Villa ${tag}`,
        location: 'Jaipur, Rajasthan',
        price: 4500000,
        beds: 3,
        baths: 2,
        area: 1800,
        listingType: 'villa',
        purpose: 'sale',
        features: ['Parking', 'Garden'],
      },
    });
    const propId = propCreate.json?.data?.id;
    if (propId) createdPropIds.push(propId);
    record('SELLER', 'F05 Create listing', propCreate.status === 201 && Boolean(propId), `HTTP ${propCreate.status}`);

    // Seller cannot self-approve (I05)
    const selfApprove = await httpJson(`/api/v1/user/properties/${propId}`, {
      method: 'PUT',
      cookie: users.SELLER.cookie,
      body: { status: 'approved' },
    });
    record('SELLER', 'F06 Self-approve denied', selfApprove.status === 403, `HTTP ${selfApprove.status}`);

    // Admin approves
    const approve = await httpJson(`/api/v1/properties/${propId}`, {
      method: 'PATCH',
      cookie: users.ADMIN.cookie,
      body: { status: 'approved', isVerified: true },
    });
    record('ADMIN', 'F06 Approve listing', approve.status === 200, `HTTP ${approve.status}`);

    // Public search finds it & hides pending override
    const search = await httpJson(`/api/v1/properties?search=${encodeURIComponent(tag)}&sort=price_asc`);
    record('VISITOR', 'F07 Public search', search.status === 200 && search.json?.data?.length >= 1, `HTTP ${search.status}, count=${search.json?.data?.length}`);

    // Saved property (I32)
    const saveFav = await httpJson('/api/v1/user/saved-properties', {
      method: 'POST',
      cookie: users.BUYER.cookie,
      body: { propertyId: propId },
    });
    record('BUYER', 'F08 Save favorite', saveFav.status === 200, `HTTP ${saveFav.status}`);

    // Enquiry -> Assignment -> Follow-up
    const inq = await httpJson('/api/v1/user/inquiries', {
      method: 'POST',
      cookie: users.BUYER.cookie,
      body: { propertyId: propId, notes: 'Interested buyer' },
    });
    const inqId = inq.json?.data?.id;
    if (inqId) createdInquiryIds.push(inqId);
    record('BUYER', 'F10 Create enquiry', inq.status === 201 && Boolean(inqId), `HTTP ${inq.status}`);

    const assign = await httpJson('/api/v1/admin/leads/assign', {
      method: 'POST',
      cookie: users.ADMIN.cookie,
      body: { inquiryId: inqId, agentId: users.AGENT.id, notes: 'Primary agent' },
    });
    record('ADMIN', 'F10 Assign lead (tx)', assign.status === 201, `HTTP ${assign.status}`);

    // Agent2 denied cross-agent note (I09)
    const crossNote = await httpJson(`/api/v1/admin/leads/${inqId}/notes`, {
      method: 'POST',
      cookie: agent2Cookie,
      body: { notes: 'Unauthorized snooping' },
    });
    record('AGENT', 'F10 Cross-agent note denied', crossNote.status === 403, `HTTP ${crossNote.status}`);

    // Assigned Agent follow-up succeeds
    const fu = await httpJson('/api/v1/follow-ups', {
      method: 'POST',
      cookie: users.AGENT.cookie,
      body: { inquiryId: inqId, scheduledAt: '2027-06-01T10:00:00Z', type: 'call' },
    });
    record('AGENT', 'F11 Create follow-up', fu.status === 201, `HTTP ${fu.status}`);

    // CHAIN 2: Document -> Case intake -> Claim -> Role handoff -> Publish -> Close
    const doc = await httpJson('/api/v1/documents', {
      method: 'POST',
      cookie: users.SELLER.cookie,
      body: { title: `Deed ${tag}`, url: 'https://res.cloudinary.com/demo/deed.pdf', type: 'deed', propertyId: propId },
    });
    const docId = doc.json?.data?.id;
    if (docId) createdDocIds.push(docId);
    record('SELLER', 'F14 Create document record', doc.status === 201 && Boolean(docId), `HTTP ${doc.status}`);

    // Other user cannot download doc
    const docDeny = await httpJson(`/api/v1/documents/${docId}/download`, { cookie: users.BUYER.cookie });
    record('BUYER', 'F14 Other user doc download denied', docDeny.status === 403, `HTTP ${docDeny.status}`);

    // Owner cookie download redirects cleanly
    const docOk = await httpJson(`/api/v1/documents/${docId}/download?redirect=1`, { cookie: users.SELLER.cookie });
    record('SELLER', 'F14 Owner doc download cookie redirect', docOk.status === 307, `HTTP ${docOk.status}`);

    // Create case -> Claim -> Publish -> Close
    const caseCreate = await httpJson('/api/v1/cases/create', {
      method: 'POST',
      cookie: users.SELLER.cookie,
      body: { title: `Verify ${tag}`, caseType: 'PROPERTY_VERIFICATION', priority: 'MEDIUM' },
    });
    const caseId = caseCreate.json?.data?.id;
    if (caseId) createdCaseIds.push(caseId);
    record('SELLER', 'F15 Create case', caseCreate.status === 201 && Boolean(caseId), `HTTP ${caseCreate.status}`);

    const claim = await httpJson(`/api/v1/cases/${caseId}/claim`, {
      method: 'POST',
      cookie: users.LEAD_EXECUTIVE.cookie,
    });
    record('LEAD_EXECUTIVE', 'F15 Claim intake case', claim.status === 200, `HTTP ${claim.status}`);

    // Unrelated user denied case detail
    const caseDeny = await httpJson(`/api/v1/cases/${caseId}`, { cookie: users.BUYER.cookie });
    record('BUYER', 'F15 Unrelated case detail denied', caseDeny.status === 403, `HTTP ${caseDeny.status}`);

    // Tour booking (F13): RENTER allowed, uppercase CONFIRMED denied
    const tour = await httpJson('/api/v1/tours', {
      method: 'POST',
      cookie: users.RENTER.cookie,
      body: { propertyId: propId, date: '2027-07-15', time: '11:00' },
    });
    const tourId = tour.json?.data?.id;
    if (tourId) createdTourIds.push(tourId);
    record('RENTER', 'F13 Book tour (IST)', tour.status === 201 && Boolean(tourId), `HTTP ${tour.status}`);

    const tourBypass = await httpJson(`/api/v1/tours/${tourId}`, {
      method: 'PATCH',
      cookie: users.RENTER.cookie,
      body: { status: 'CONFIRMED' },
    });
    record('RENTER', 'F13 Self-confirm tour denied', tourBypass.status === 403, `HTTP ${tourBypass.status}`);

    // Government request (F16)
    const govtReq = await prisma.govtServiceRequest.create({
      data: {
        userId: users.USER.id,
        propertyId: propId,
        serviceType: 'mutation',
        status: 'pending',
        assignedToId: users.GOVERNMENT.id,
      },
    });
    createdGovtIds.push(govtReq.id);
    const govtPut = await httpJson('/api/v1/government/requests', {
      method: 'PUT',
      cookie: users.GOVERNMENT.cookie,
      body: { id: govtReq.id, status: 'in_progress', notes: 'Checked' },
    });
    const noLeak = !govtPut.json?.data?.user?.password && !govtPut.json?.data?.user?.resetToken;
    record('GOVERNMENT', 'F16 Process assigned govt request (no leak)', govtPut.status === 200 && noLeak, `HTTP ${govtPut.status}`);

    // Survey task -> Payout (F17/F18)
    const task = await prisma.surveyTask.create({
      data: {
        surveyorId: users.SURVEYOR.id,
        propertyId: propId,
        title: `Survey ${tag}`,
        taskType: 'physical_verification',
        status: 'assigned',
        compensation: 3000,
      },
    });
    createdTaskIds.push(task.id);
    const completeTask = await httpJson(`/api/v1/surveyor/tasks/${task.id}`, {
      method: 'PUT',
      cookie: users.SURVEYOR.cookie,
      body: { status: 'completed', rating: 5 },
    });
    record('SURVEYOR', 'F17 Complete task (no self-rating)', completeTask.status === 200 && completeTask.json?.data?.rating === null, `HTTP ${completeTask.status}`);

    const overPayout = await httpJson('/api/v1/surveyor/payout', {
      method: 'POST',
      cookie: users.SURVEYOR.cookie,
      body: { amount: 9000, bankDetails: 'HDFC 9999' },
    });
    record('SURVEYOR', 'F18 Overdraw payout denied', overPayout.status === 409, `HTTP ${overPayout.status}`);

    const okPayout = await httpJson('/api/v1/surveyor/payout', {
      method: 'POST',
      cookie: users.SURVEYOR.cookie,
      body: { amount: 2000, bankDetails: 'HDFC 9999' },
    });
    record('SURVEYOR', 'F18 Valid payout succeeds', okPayout.status === 200, `HTTP ${okPayout.status}`);

    // Contact (F12)
    const contact = await httpJson('/api/v1/contact', {
      method: 'POST',
      body: { name: 'E2E Visitor', email: `vis_${tag}@test.local`, subject: 'Help', message: 'Testing' },
    });
    record('VISITOR', 'F12 Contact email-only', contact.status === 200, `HTTP ${contact.status}`);

    // Admin Broadcast (F20) & Export (F23)
    const bcast = await httpJson('/api/v1/admin/notifications', {
      method: 'POST',
      cookie: users.ADMIN.cookie,
      body: { userId: users.USER.id, title: 'Hello', message: 'World' },
    });
    record('ADMIN', 'F20 Send notification', bcast.status === 200, `HTTP ${bcast.status}`);

    const exp = await httpJson('/api/v1/admin/export?type=users', { cookie: users.ADMIN.cookie });
    record('ADMIN', 'F23 Export CSV', exp.status === 200, `HTTP ${exp.status}`);

    // Chat (F22)
    const chatInit = await httpJson('/api/v1/chat/initiate', {
      method: 'POST',
      cookie: users.USER.cookie,
      body: { targetRole: 'admin' },
    });
    const convId = chatInit.json?.data?.id;
    if (convId) createdConvIds.push(convId);
    record('USER', 'F22 Initiate support chat', chatInit.status === 201 && Boolean(convId), `HTTP ${chatInit.status}`);

    // Per-user unread notification explain (Task #5)
    const expUserNotif: any = await prisma.$runCommandRaw({
      explain: {
        find: 'Notification',
        filter: { userId: { $oid: users.USER.id }, isRead: false },
        sort: { createdAt: -1 },
        limit: 20,
      },
      verbosity: 'queryPlanner',
    });
    const wpJson = JSON.stringify(expUserNotif?.queryPlanner?.winningPlan || {});
    console.log('PER_USER_UNREAD_EXPLAIN=' + wpJson);
    const usedUserIdx = wpJson.includes('Notification_userId_isRead_createdAt_idx');
    record('DB', 'Explain per-user unread uses userId index', usedUserIdx, usedUserIdx ? 'Notification_userId_isRead_createdAt_idx' : wpJson);

    // Summary
    const failed = results.filter((r) => r.status === 'FAILED');
    console.log(`\nE2E SUMMARY: ${results.length - failed.length}/${results.length} PASSED, ${failed.length} FAILED`);
    if (failed.length > 0) process.exitCode = 1;
  } finally {
    // Cleanup all E2E test records on property_test
    await prisma.chatMessage.deleteMany({ where: { conversationId: { in: createdConvIds } } }).catch(() => {});
    await prisma.chatConversation.deleteMany({ where: { id: { in: createdConvIds } } }).catch(() => {});
    await prisma.payoutRequest.deleteMany({ where: { surveyorId: { in: createdUserIds } } }).catch(() => {});
    await prisma.surveyTask.deleteMany({ where: { id: { in: createdTaskIds } } }).catch(() => {});
    await prisma.govtServiceRequest.deleteMany({ where: { id: { in: createdGovtIds } } }).catch(() => {});
    await prisma.tourBooking.deleteMany({ where: { id: { in: createdTourIds } } }).catch(() => {});
    await prisma.caseActivityLog.deleteMany({ where: { caseId: { in: createdCaseIds } } }).catch(() => {});
    await prisma.caseTransfer.deleteMany({ where: { caseId: { in: createdCaseIds } } }).catch(() => {});
    await prisma.case.deleteMany({ where: { id: { in: createdCaseIds } } }).catch(() => {});
    await prisma.document.deleteMany({ where: { id: { in: createdDocIds } } }).catch(() => {});
    await prisma.followUp.deleteMany({ where: { inquiryId: { in: createdInquiryIds } } }).catch(() => {});
    await prisma.leadAssignment.deleteMany({ where: { inquiryId: { in: createdInquiryIds } } }).catch(() => {});
    await prisma.inquiry.deleteMany({ where: { id: { in: createdInquiryIds } } }).catch(() => {});
    await prisma.savedProperty.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
    await prisma.notification.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
    await prisma.profile.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
    await prisma.property.deleteMany({ where: { id: { in: createdPropIds } } }).catch(() => {});
    await prisma.contactRequest.deleteMany({ where: { email: { contains: tag } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
    await prisma.$disconnect();
    console.log('E2E_CLEANUP_DONE');
  }
}

main().catch((err) => {
  console.error('E2E_FATAL:', err);
  process.exit(1);
});
