/**
 * Guarded, idempotent Bihar-focused seed script for Bharat Bhoomi Solutions.
 *
 * Safety:
 * - Allowed databases: property_test or property_staging ONLY. Refuses all others.
 * - Dry-run by default; requires --execute to write.
 * - Reads SEED_PASSWORD (12+ chars required) and ENCRYPTION_KEY from env; never prints secrets.
 * - No real email, SMS, or Cloudinary uploads (uses placehold.co URLs).
 */
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient, AppRole, CaseStatus, CaseType, CasePriority } from '@prisma/client';

const ALLOWED_DBS = new Set(['property_test', 'property_staging']);
const isExecute = process.argv.includes('--execute');

const ALL_ROLES: AppRole[] = [
  'USER', 'BUYER', 'SELLER', 'RENTER', 'AGENT', 'SURVEYOR', 'GOVERNMENT', 'ADMIN',
  'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE', 'QUALITY_CHECK',
  'AREA_MANAGER', 'STATE_HEAD',
];

const BIHAR_LOCATIONS = [
  'Boring Road, Patna, Bihar',
  'Kankarbagh, Patna, Bihar',
  'Bailey Road, Patna, Bihar',
  'Danapur, Patna, Bihar',
  'Rajendra Nagar, Patna, Bihar',
  'Patliputra Colony, Patna, Bihar',
  'Civil Lines, Gaya, Bihar',
  'Bodh Gaya Road, Gaya, Bihar',
  'Mithanpura, Muzaffarpur, Bihar',
  'Brahmapura, Muzaffarpur, Bihar',
  'Tilkamanjhi, Bhagalpur, Bihar',
  'Laheriasarai, Darbhanga, Bihar',
  'Line Bazar, Purnia, Bihar',
  'Station Road, Ara, Bihar',
  'Kapasiya, Begusarai, Bihar',
  'Mirchaibari, Katihar, Bihar',
  'Ranchi Road, Bihar Sharif, Bihar',
  'Subhash Nagar, Hajipur, Bihar',
];

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Rohan', 'Priya', 'Vikash', 'Neha', 'Saurabh', 'Pooja',
  'Manish', 'Kavita', 'Rahul', 'Shruti', 'Deepak', 'Ritu', 'Vivek', 'Suman',
  'Nikhil', 'Megha', 'Aditya', 'Komal', 'Prashant', 'Swati', 'Alok', 'Jyoti',
  'Kundan', 'Archana', 'Rakesh', 'Nisha',
];
const LAST_NAMES = [
  'Sinha', 'Verma', 'Kumar', 'Singh', 'Jha', 'Mishra', 'Prasad', 'Thakur',
  'Yadav', 'Choudhary', 'Pandey', 'Shrivastava', 'Ranjan', 'Pathak',
];

const LISTING_TYPES = ['apartment', 'villa', 'land', 'commercial', 'duplex'];
const PURPOSES = ['sale', 'rent', 'lease'];
const STATUSES = ['approved', 'active', 'pending', 'rejected', 'draft', 'sold', 'archived'];

const FEATURES_POOL = [
  '24x7 Water Supply', 'Covered Parking', 'Power Backup', 'Gated Security',
  'Modular Kitchen', 'CCTV Surveillance', 'Lift Access', 'Boundary Wall',
  'Wide Approach Road', 'Near School & Hospital',
];

function getDbName(url: string): string {
  const after = url.split('://')[1] || '';
  return (after.split('?')[0] || '').split('/').pop() || '';
}

function encryptBank(plaintext: string, rawKey: string): string {
  const key = crypto.createHash('sha256').update(rawKey).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

function placeholderImg(label: string, bg: string): string {
  return `https://placehold.co/800x500/${bg}/ffffff?text=${encodeURIComponent(label)}`;
}

async function main() {
  const dbName = getDbName(process.env.DATABASE_URL || '');
  if (!ALLOWED_DBS.has(dbName)) {
    throw new Error(`REFUSED: "${dbName}" is not property_test or property_staging.`);
  }

  const seedPassword = process.env.SEED_PASSWORD || '';
  const encryptionKey = process.env.ENCRYPTION_KEY || '';
  if (isExecute) {
    if (seedPassword.length < 12) {
      throw new Error('SEED_PASSWORD must be set in env and at least 12 characters long.');
    }
    if (!encryptionKey) {
      throw new Error('ENCRYPTION_KEY must be set in env to encrypt fake bank details.');
    }
  }

  console.log(`Target database: ${dbName}`);
  console.log(`Mode: ${isExecute ? 'EXECUTE' : 'DRY-RUN'}`);
  if (!isExecute) {
    console.log('Dry-run plan: 28 users (2 x 14 roles), 64 Bihar properties, linked records for all core models.');
    console.log('Pass --execute to seed.');
    return;
  }

  const prisma = new PrismaClient();
  try {
    const pwHash = await bcrypt.hash(seedPassword, 12);

    // 1. Seed 2 users per role (28 total) + Profile + Permissions
    const usersByRole = new Map<AppRole, Array<{ id: string; email: string; role: AppRole }>>();
    let nameIdx = 0;

    for (const role of ALL_ROLES) {
      const list: Array<{ id: string; email: string; role: AppRole }> = [];
      for (let i = 1; i <= 2; i++) {
        const email = `${role.toLowerCase()}${i}@demo.test`;
        const firstName = FIRST_NAMES[nameIdx % FIRST_NAMES.length];
        const lastName = LAST_NAMES[nameIdx % LAST_NAMES.length];
        const city = i === 1 ? 'Patna' : 'Gaya';
        const phone = `+9198${String(10000000 + nameIdx * 1117).slice(0, 8)}`;
        nameIdx++;

        const user = await prisma.user.upsert({
          where: { email },
          update: { role, status: 'active' },
          create: {
            email,
            password: pwHash,
            firstName,
            lastName,
            phone,
            role,
            status: 'active',
            sessionVersion: 0,
          },
        });

        const fakeBank = `FAKE-SBI-${role.slice(0, 3)}-${i}-000${1000 + nameIdx} / SBIN0000123`;
        await prisma.profile.upsert({
          where: { userId: user.id },
          update: {},
          create: {
            userId: user.id,
            city,
            state: 'Bihar',
            country: 'India',
            zipCode: i === 1 ? '800001' : '823001',
            address: `${BIHAR_LOCATIONS[nameIdx % BIHAR_LOCATIONS.length]}`,
            bio: `Test ${role} account for Bharat Bhoomi Solutions (Bihar staging).`,
            bankDetails: encryptBank(fakeBank, encryptionKey),
            bankKeyVersion: 2,
          },
        });

        if (role === 'TEAM_LEADER' || role === 'LEAD_EXECUTIVE' || role === 'VERIFICATION_EXECUTIVE') {
          await prisma.permission.upsert({
            where: { userId: user.id },
            update: {},
            create: {
              userId: user.id,
              permissions: ['leads.view_all', 'leads.status_update', 'notes.view', 'notes.add', 'followups.view', 'followups.manage', 'property.view_all'],
            },
          });
        }

        list.push({ id: user.id, email: user.email, role: user.role });
      }
      usersByRole.set(role, list);
    }

    const admin1 = usersByRole.get('ADMIN')![0];
    const buyer1 = usersByRole.get('BUYER')![0];
    const buyer2 = usersByRole.get('BUYER')![1];
    const seller1 = usersByRole.get('SELLER')![0];
    const seller2 = usersByRole.get('SELLER')![1];
    const user1 = usersByRole.get('USER')![0];
    const renter1 = usersByRole.get('RENTER')![0];
    const agent1 = usersByRole.get('AGENT')![0];
    const agent2 = usersByRole.get('AGENT')![1];
    const surveyor1 = usersByRole.get('SURVEYOR')![0];
    const surveyor2 = usersByRole.get('SURVEYOR')![1];
    const govt1 = usersByRole.get('GOVERNMENT')![0];
    const leadExec1 = usersByRole.get('LEAD_EXECUTIVE')![0];
    const teamLeader1 = usersByRole.get('TEAM_LEADER')![0];
    const verExec1 = usersByRole.get('VERIFICATION_EXECUTIVE')![0];
    const qc1 = usersByRole.get('QUALITY_CHECK')![0];
    const am1 = usersByRole.get('AREA_MANAGER')![0];
    const sh1 = usersByRole.get('STATE_HEAD')![0];

    // 2. SiteSettings singleton (idempotent)
    const existingSettings = await prisma.$runCommandRaw({ find: 'SiteSettings', filter: { singletonKey: 'default' }, limit: 1 }) as any;
    if (!existingSettings?.cursor?.firstBatch?.length) {
      await prisma.$runCommandRaw({
        insert: 'SiteSettings',
        documents: [{
          singletonKey: 'default',
          phone: '+91 612 555 0100',
          email: 'support@demo.test',
          address: 'Boring Road Crossing, Patna, Bihar 800001',
          hours: 'Mon-Sat: 9:30 AM - 6:30 PM IST',
          statProperties: 64,
          statOwners: 28,
          statDocuments: 24,
          statRating: 4.8,
          statSupport: 24,
          updatedAt: { $date: new Date().toISOString() },
        }],
      });
    }

    // 3. Catalogue models (Service, GovtService, HowItWorksStep, BlogPost, Testimonial)
    const services = [
      {
        slug: 'land-verification',
        title: 'Land Verification',
        description: 'End-to-end title and ground survey checks across Bihar.',
        icon: 'ShieldCheck',
        features: ['Title deed check', 'Jamabandi verification', 'On-ground survey'],
        href: '/services/land-verification',
        color: 'bg-primary/10 text-primary',
      },
      {
        slug: 'buy-sell-property',
        title: 'Buy & Sell Property',
        description: 'Assisted verified property transactions across Patna and Bihar.',
        icon: 'Home',
        features: ['Verified listings', 'Assisted site visits', 'Closing support'],
        href: '/services/buy-sell-property',
        color: 'bg-emerald-500/10 text-emerald-700',
      },
      {
        slug: 'legal-title-audit',
        title: 'Legal Title Audit',
        description: '30-year encumbrance and jamabandi review by local experts.',
        icon: 'FileCheck',
        features: ['30-year EC check', 'Mutation review', 'Legal opinion'],
        href: '/services/legal-title-audit',
        color: 'bg-blue-500/10 text-blue-700',
      },
    ];
    for (const s of services) {
      await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
    }

    const govtServices = [
      { slug: 'mutation-dakhil-kharij', name: 'Mutation (Dakhil Kharij)', description: 'Update Bihar land revenue records after purchase.', fee: 2500, estimatedDays: 30, category: 'Land Records' },
      { slug: 'land-measurement-mapi', name: 'Land Measurement (Mapi)', description: 'Official boundary measurement by certified Amin.', fee: 5000, estimatedDays: 15, category: 'Survey' },
      { slug: 'lpc-issuance', name: 'LPC Issuance', description: 'Land Possession Certificate for bank loan & records.', fee: 1500, estimatedDays: 10, category: 'Certificates' },
      { slug: 'jamabandi-copy', name: 'Certified Jamabandi Copy', description: 'Certified extract from Bihar Bhumi records.', fee: 800, estimatedDays: 7, category: 'Documents' },
    ];
    for (const gs of govtServices) {
      await prisma.govtService.upsert({ where: { slug: gs.slug }, update: {}, create: gs });
    }

    const steps = [
      { stepNumber: 1, title: 'List or Discover Property', description: 'Browse verified Bihar properties or submit your listing.' },
      { stepNumber: 2, title: 'Document & Legal Check', description: 'Our team verifies deed, mutation, and jamabandi records.' },
      { stepNumber: 3, title: 'On-Ground Survey', description: 'Certified surveyors inspect boundaries and location.' },
      { stepNumber: 4, title: 'Safe Transaction', description: 'Proceed confidently with verified reports and support.' },
    ];
    for (const st of steps) {
      await prisma.howItWorksStep.upsert({ where: { stepNumber: st.stepNumber }, update: {}, create: st });
    }

    const blogs = [
      { slug: 'patna-real-estate-2026', title: 'Top Emerging Localities in Patna for 2026', excerpt: 'Bailey Road, Danapur, and Kankarbagh continue to lead residential demand in Bihar.', content: '<p>Bailey Road, Danapur, and Kankarbagh continue to lead residential demand in Bihar.</p>', category: 'Market Trends', imageUrl: placeholderImg('Patna 2026', '004733'), authorId: admin1.id, date: new Date('2026-11-15T10:00:00Z') },
      { slug: 'bihar-mutation-guide', title: 'Complete Guide to Dakhil Kharij in Bihar', excerpt: 'Documents required and timeline for online land mutation in Bihar.', content: '<p>Learn the documents required and timeline for online land mutation in Bihar.</p>', category: 'Legal', imageUrl: placeholderImg('Dakhil Kharij', '1e3a8a'), authorId: admin1.id, date: new Date('2026-11-28T10:00:00Z') },
      { slug: 'muzaffarpur-commercial-hub', title: 'Muzaffarpur Commercial Growth Corridors', excerpt: 'Strong rental yields in Mithanpura and Brahmapura commercial spaces.', content: '<p>Mithanpura and Brahmapura offer strong rental yields for commercial spaces.</p>', category: 'Investment', imageUrl: placeholderImg('Muzaffarpur', '0f766e'), authorId: admin1.id, date: new Date('2026-12-10T10:00:00Z') },
    ];
    for (const b of blogs) {
      await prisma.blogPost.upsert({ where: { slug: b.slug }, update: {}, create: b });
    }

    const existingTestimonials = await prisma.testimonial.count();
    if (existingTestimonials === 0) {
      await prisma.testimonial.createMany({
        data: [
          { name: 'Rajeev Ranjan', location: 'Patna, Bihar', text: 'Verified plot purchase in Danapur was smooth and transparent.', rating: 5, isApproved: true },
          { name: 'Sunita Devi', location: 'Gaya, Bihar', text: 'Mutation service saved weeks of office visits.', rating: 5, isApproved: true },
          { name: 'Amitabh Jha', location: 'Darbhanga, Bihar', text: 'Accurate ground survey and clear documentation report.', rating: 4, isApproved: true },
          { name: 'Pending Reviewer', location: 'Bhagalpur, Bihar', text: 'Awaiting moderation approval.', rating: 4, isApproved: false },
        ],
      });
    }

    // 4. Seed 64 realistic Bihar properties (idempotent by title check)
    const owners = [seller1.id, seller2.id, agent1.id, agent2.id, user1.id];
    const seededProps: Array<{ id: string; title: string; status: string; ownerId: string; price: number }> = [];

    for (let i = 0; i < 64; i++) {
      const location = BIHAR_LOCATIONS[i % BIHAR_LOCATIONS.length];
      const listingType = LISTING_TYPES[i % LISTING_TYPES.length];
      const purpose = PURPOSES[i % PURPOSES.length];
      const status = STATUSES[i % STATUSES.length];
      const ownerId = owners[i % owners.length];
      const city = location.split(',')[1]?.trim() || 'Patna';
      const title = `[BIHAR-DEMO-${String(i + 1).padStart(2, '0')}] ${listingType.charAt(0).toUpperCase() + listingType.slice(1)} for ${purpose} in ${city}`;
      const price = purpose === 'sale' ? 2200000 + i * 185000 : 12000 + i * 1500;
      const isVerified = status === 'approved' || status === 'active' || status === 'sold';
      const img1 = placeholderImg(`${city} ${listingType} ${i + 1}`, ['004733', '1e40af', '0f766e', '7c2d12', '334155'][i % 5]);
      const img2 = placeholderImg(`${city} Interior ${i + 1}`, '475569');
      const features = JSON.stringify([FEATURES_POOL[i % FEATURES_POOL.length], FEATURES_POOL[(i + 3) % FEATURES_POOL.length], FEATURES_POOL[(i + 5) % FEATURES_POOL.length]]);

      let prop = await prisma.property.findFirst({ where: { title } });
      if (!prop) {
        prop = await prisma.property.create({
          data: {
            ownerId,
            title,
            description: `Demo Bihar ${listingType} property located at ${location}. Status: ${status}.`,
            location,
            price,
            status,
            isVerified,
            verifiedBadge: isVerified,
            rejectionReason: status === 'rejected' ? 'Boundary sketch mismatch — please re-upload survey sheet.' : null,
            beds: listingType === 'land' || listingType === 'commercial' ? 0 : (i % 4) + 1,
            baths: listingType === 'land' ? 0 : (i % 3) + 1,
            area: listingType === 'land' ? 1361 + i * 50 : 650 + i * 35,
            listingType,
            purpose,
            imageUrl: img1,
            imageUrls: [img1, img2],
            features,
            trustScore: isVerified ? 82 + (i % 15) : status === 'pending' ? 35 : 15,
            riskLevel: isVerified ? 'LOW' : status === 'pending' ? 'MEDIUM' : 'HIGH',
            safetyRating: isVerified ? Number((8.0 + (i % 18) / 10).toFixed(1)) : null,
            legalSafety: isVerified ? Number((8.2 + (i % 16) / 10).toFixed(1)) : null,
            neighborhoodSafety: isVerified ? Number((7.8 + (i % 18) / 10).toFixed(1)) : null,
            investmentSafety: isVerified ? Number((8.1 + (i % 17) / 10).toFixed(1)) : null,
            publishedAt: isVerified ? new Date(Date.now() - i * 86400_000) : null,
            archivedAt: status === 'archived' ? new Date() : null,
            soldDate: status === 'sold' ? new Date() : null,
            version: 0,
          },
        });
      }
      seededProps.push({ id: prop.id, title: prop.title, status: prop.status, ownerId: prop.ownerId, price: prop.price });
    }

    const liveProps = seededProps.filter((p) => p.status === 'approved' || p.status === 'active');

    // 5. SavedProperty (I32) & SavedSearch
    if ((await prisma.savedProperty.count()) === 0) {
      for (let i = 0; i < Math.min(6, liveProps.length); i++) {
        await prisma.savedProperty.upsert({
          where: { userId_propertyId: { userId: i % 2 === 0 ? buyer1.id : buyer2.id, propertyId: liveProps[i].id } },
          create: { userId: i % 2 === 0 ? buyer1.id : buyer2.id, propertyId: liveProps[i].id },
          update: {},
        });
      }
    }
    if ((await prisma.savedSearch.count()) === 0) {
      await prisma.savedSearch.createMany({
        data: [
          { userId: buyer1.id, title: 'Patna 3 BHK Sale', criteria: JSON.stringify({ location: 'Patna', purpose: 'sale', beds: 3 }), alertEnabled: true },
          { userId: renter1.id, title: 'Gaya Rentals', criteria: JSON.stringify({ location: 'Gaya', purpose: 'rent', maxPrice: 30000 }), alertEnabled: true },
        ],
      });
    }

    // 6. Inquiries, LeadAssignments, FollowUps, PropertyNotes, AgentLeads
    if ((await prisma.inquiry.count()) === 0) {
      for (let i = 0; i < 8; i++) {
        const targetProp = liveProps[i % liveProps.length];
        const assignee = i % 2 === 0 ? agent1.id : agent2.id;
        const inq = await prisma.inquiry.create({
          data: {
            propertyId: targetProp.id,
            userId: i % 2 === 0 ? buyer1.id : buyer2.id,
            agentId: assignee,
            assignedAgentId: assignee,
            status: ['new', 'contacted', 'qualified', 'closed'][i % 4],
            leadStatus: ['new', 'contacted', 'qualified', 'closed'][i % 4],
            customerMessage: `Interested in visiting ${targetProp.title}.`,
            source: 'website',
            isConnected: true,
            isQualified: i % 4 >= 2,
          },
        });
        await prisma.leadAssignment.create({
          data: { inquiryId: inq.id, agentId: assignee, assignedById: admin1.id, status: 'active', notes: 'Seeded assignment' },
        });
        await prisma.followUp.create({
          data: {
            inquiryId: inq.id,
            assignedToId: assignee,
            type: i % 2 === 0 ? 'call' : 'visit',
            scheduledAt: new Date(Date.now() + (i + 1) * 86400_000),
            status: i % 3 === 0 ? 'completed' : 'pending',
            notes: 'Scheduled Bihar client follow-up',
          },
        });
        await prisma.propertyNote.create({
          data: { propertyId: targetProp.id, authorId: admin1.id, content: `Admin verification note #${i + 1}` },
        });
      }
    }
    if ((await prisma.agentLead.count()) === 0) {
      await prisma.agentLead.createMany({
        data: [
          { agentId: agent1.id, name: 'Sanjay Mishra', interest: '3 BHK Patna', budget: '₹60L', status: 'Hot', contactPhone: '+919800000001' },
          { agentId: agent2.id, name: 'Rekha Kumari', interest: 'Land in Gaya', budget: '₹35L', status: 'Warm', contactPhone: '+919800000002' },
        ],
      });
    }

    // 7. Documents & Cases across every workflow stage
    if ((await prisma.document.count()) === 0) {
      for (let i = 0; i < 8; i++) {
        const p = seededProps[i];
        await prisma.document.create({
          data: {
            title: `Sale Deed #${i + 1}`,
            url: placeholderImg(`Deed ${i + 1}`, '1f2937'),
            type: 'deed',
            status: ['pending', 'verified', 'rejected'][i % 3],
            userId: p.ownerId,
            propertyId: p.id,
            verifiedById: i % 3 === 1 ? admin1.id : null,
            verifiedAt: i % 3 === 1 ? new Date() : null,
            rejectionReason: i % 3 === 2 ? 'Scan blurred — re-upload clearly' : null,
          },
        });
      }
    }

    const CASE_STAGES: Array<{ status: CaseStatus; role: AppRole; assignee: string | null }> = [
      { status: 'CREATED', role: 'LEAD_EXECUTIVE', assignee: null },
      { status: 'ASSIGNED', role: 'TEAM_LEADER', assignee: teamLeader1.id },
      { status: 'UNDER_VERIFICATION', role: 'VERIFICATION_EXECUTIVE', assignee: verExec1.id },
      { status: 'SURVEY_PENDING', role: 'SURVEYOR', assignee: surveyor1.id },
      { status: 'QC_PENDING', role: 'QUALITY_CHECK', assignee: qc1.id },
      { status: 'AM_REVIEW', role: 'AREA_MANAGER', assignee: am1.id },
      { status: 'STATE_APPROVAL', role: 'STATE_HEAD', assignee: sh1.id },
      { status: 'PUBLISHED', role: 'ADMIN', assignee: admin1.id },
      { status: 'CLOSED', role: 'ADMIN', assignee: admin1.id },
    ];
    if ((await prisma.case.count()) === 0) {
      for (let i = 0; i < CASE_STAGES.length; i++) {
        const st = CASE_STAGES[i];
        const p = seededProps[i];
        const c = await prisma.case.create({
          data: {
            title: `Verification Case ${i + 1}: ${p.title}`,
            description: `Seeded case at stage ${st.status}.`,
            caseType: 'PROPERTY_VERIFICATION' as CaseType,
            priority: (['LOW', 'MEDIUM', 'HIGH'] as CasePriority[])[i % 3],
            createdBy: p.ownerId,
            currentRole: st.role,
            currentAssignee: st.assignee,
            status: st.status,
            isPublished: st.status === 'PUBLISHED' || st.status === 'CLOSED',
            closedAt: st.status === 'CLOSED' ? new Date() : null,
            workflowStage: i + 1,
            propertyId: p.id,
          },
        });
        await prisma.caseActivityLog.create({
          data: { caseId: c.id, userId: admin1.id, action: 'CREATED', newValue: JSON.stringify({ status: st.status }) },
        });
        if (st.assignee) {
          await prisma.caseTransfer.create({
            data: { caseId: c.id, fromUserId: leadExec1.id, toUserId: st.assignee, fromRole: 'LEAD_EXECUTIVE', toRole: st.role, transferType: 'TRANSFER', remarks: `Seeded transfer to ${st.role}` },
          });
        }
        if (st.status !== 'CLOSED' && st.status !== 'PUBLISHED') {
          await prisma.activeCaseKey.upsert({
            where: { propertyId_caseType: { propertyId: p.id, caseType: 'PROPERTY_VERIFICATION' } },
            create: { propertyId: p.id, caseType: 'PROPERTY_VERIFICATION', caseId: c.id },
            update: {},
          });
        }
      }
    }

    // 8. TourBookings, GovtServiceRequests, SurveyTasks, Commissions, Payouts, Transactions
    if ((await prisma.tourBooking.count()) === 0) {
      await prisma.tourBooking.createMany({
        data: [
          { propertyId: liveProps[0].id, userId: buyer1.id, date: '2027-02-15', time: '10:30', status: 'pending', notes: 'Morning visit' },
          { propertyId: liveProps[1].id, userId: renter1.id, date: '2027-02-16', time: '14:00', status: 'confirmed', notes: 'Family visit' },
        ],
      });
    }

    if ((await prisma.govtServiceRequest.count()) === 0) {
      await prisma.govtServiceRequest.createMany({
        data: [
          { userId: user1.id, propertyId: liveProps[0].id, serviceType: 'Mutation (Dakhil Kharij)', status: 'pending', fee: 2500, assignedToId: govt1.id },
          { userId: seller1.id, propertyId: liveProps[1].id, serviceType: 'LPC Issuance', status: 'in_progress', fee: 1500, assignedToId: govt1.id, notes: 'Verification under review' },
          { userId: buyer1.id, propertyId: liveProps[2].id, serviceType: 'Land Measurement (Mapi)', status: 'completed', fee: 5000, assignedToId: govt1.id },
        ],
      });
    }

    if ((await prisma.surveyTask.count()) === 0) {
      await prisma.surveyTask.createMany({
        data: [
          { title: 'Patna Plot Survey #1', taskType: 'physical_verification', surveyorId: surveyor1.id, propertyId: liveProps[0].id, status: 'completed', compensation: 5000, rating: 4.5, completedAt: new Date() },
          { title: 'Gaya Villa Survey #2', taskType: 'boundary_check', surveyorId: surveyor1.id, propertyId: liveProps[1].id, status: 'in_progress', compensation: 3500 },
          { title: 'Muzaffarpur Land Survey #3', taskType: 'physical_verification', surveyorId: surveyor2.id, propertyId: liveProps[2].id, status: 'assigned', compensation: 4000 },
        ],
      });
    }

    if ((await prisma.commissionRecord.count()) === 0) {
      await prisma.commissionRecord.createMany({
        data: [
          { propertyId: liveProps[0].id, agentId: agent1.id, amount: 45000, rate: 1.5, status: 'paid', paymentDate: new Date() },
          { propertyId: liveProps[1].id, agentId: agent2.id, amount: 30000, rate: 1.0, status: 'pending' },
        ],
      });
    }

    if ((await prisma.payoutRequest.count()) === 0) {
      await prisma.payoutRequest.create({
        data: {
          surveyorId: surveyor1.id,
          amount: 2000,
          status: 'pending',
          notes: 'Partial withdrawal against completed Patna survey',
          bankDetails: encryptBank('FAKE-SBI-SUR-1-000123 / SBIN0000123', encryptionKey),
        },
      });
    }

    if ((await prisma.transaction.count()) === 0) {
      await prisma.transaction.createMany({
        data: [
          { userId: buyer1.id, amount: 2500, type: 'Govt Fee', method: 'Manual', status: 'Paid' },
          { userId: seller1.id, amount: 4999, type: 'Verification Fee', method: 'Manual', status: 'Pending' },
        ],
      });
    }

    // 9. Notifications, Chat, ContactRequests, AdminTasks, UserActivityLog, AuditLog
    if ((await prisma.notification.count()) === 0) {
      await prisma.notification.createMany({
        data: [
          { userId: user1.id, title: 'Welcome to Bharat Bhoomi', message: 'Your Patna staging account is ready.', type: 'info', isRead: false },
          { userId: seller1.id, title: 'Listing Approved', message: 'Your Patna listing is now live.', type: 'success', isRead: false },
          { userId: agent1.id, title: 'New Lead Assigned', message: 'Follow up with your assigned Bihar buyer.', type: 'info', isRead: true },
        ],
      });
    }

    if ((await prisma.chatConversation.count()) === 0) {
      const conv = await prisma.chatConversation.create({
        data: {
          type: 'direct',
          title: 'Support Chat',
          participants: JSON.stringify([user1.id, admin1.id]),
        },
      });
      await prisma.chatMessage.createMany({
        data: [
          { conversationId: conv.id, senderId: user1.id, content: 'Namaste, need help verifying my Patna plot.', readBy: JSON.stringify([user1.id, admin1.id]) },
          { conversationId: conv.id, senderId: admin1.id, content: 'Namaste! Please upload the sale deed in your verification tab.', readBy: JSON.stringify([admin1.id]) },
        ],
      });
    }

    if ((await prisma.contactRequest.count()) === 0) {
      await prisma.contactRequest.createMany({
        data: [
          { name: 'Ramesh Prasad', phone: '+919876500001', email: 'ramesh@demo.test', message: 'Interested in Danapur land verification.', type: 'Contact', status: 'New' },
          { name: 'Anjali Sinha', phone: '+919876500002', email: 'anjali@demo.test', message: 'Callback requested for Gaya flat.', type: 'Callback', status: 'Contacted' },
        ],
      });
    }

    if ((await prisma.adminTask.count()) === 0) {
      await prisma.adminTask.create({
        data: { title: 'Review pending Bihar listings', description: 'Check boundary documents.', status: 'pending', priority: 'high', assignedToId: admin1.id },
      });
    }

    if ((await prisma.userActivityLog.count()) === 0) {
      await prisma.userActivityLog.create({
        data: { userId: buyer1.id, propertyId: liveProps[0].id, action: 'view', details: JSON.stringify({ source: 'seed' }) },
      });
    }

    if ((await prisma.auditLog.count()) === 0) {
      await prisma.auditLog.create({
        data: { userId: admin1.id, action: 'user.created', entityType: 'system', details: JSON.stringify({ note: 'Seeded Bihar staging data' }) },
      });
    }

    console.log('✅ Seed completed successfully (idempotent).');
    console.log('ℹ️ Intentionally NOT seeded (ephemeral runtime tables): OtpVerification, IdempotencyRecord, OutboxEvent, SavedSearchDelivery.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error('❌ Seed failed:', e.message || e);
  process.exit(1);
});
