import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ─── CLEAR DATABASE ───────────────────────────────────────────────
  // Use raw delete commands — MongoDB Atlas M0 does not support the
  // multi-document transactions that Prisma wraps deleteMany() in.
  console.log('🗑️  Clearing database...')
  const CLEAR_COLLECTIONS = [
    'Notification', 'TourBooking', 'CRMActivity', 'ChatMessage', 'SurveyTask',
    'CommissionRecord', 'GovtServiceRequest', 'Inquiry', 'Document',
    'CRMDeal', 'ChatConversation', 'CRMContact', 'Profile', 'Property', 'User',
    'Service', 'GovtService', 'Testimonial', 'BlogPost', 'HowItWorksStep',
  ]
  for (const col of CLEAR_COLLECTIONS) {
    await db.$runCommandRaw({ delete: col, deletes: [{ q: {}, limit: 0 }] })
  }
  console.log('✅ Database cleared')

  // ─── USERS ──────────────────────────────────────────────────────────
  const password = await bcrypt.hash('Password@123', 10)

  const admin = await db.user.create({
    data: {
      email: 'admin@property.com',
      password,
      firstName: 'Admin',
      lastName: 'User',
      phone: '+91-9000000001',
      role: 'admin',
      status: 'active',
    },
  })

  const buyer = await db.user.create({
    data: {
      email: 'buyer@property.com',
      password,
      firstName: 'Rahul',
      lastName: 'Sharma',
      phone: '+91-9000000002',
      role: 'user',
      status: 'active',
    },
  })

  const seller = await db.user.create({
    data: {
      email: 'seller@property.com',
      password,
      firstName: 'Priya',
      lastName: 'Mehta',
      phone: '+91-9000000003',
      role: 'user',
      status: 'active',
    },
  })

  const agent = await db.user.create({
    data: {
      email: 'agent@property.com',
      password,
      firstName: 'Arjun',
      lastName: 'Singh',
      phone: '+91-9000000004',
      role: 'agent',
      status: 'active',
    },
  })

  const surveyor = await db.user.create({
    data: {
      email: 'surveyor@property.com',
      password,
      firstName: 'Kavita',
      lastName: 'Rao',
      phone: '+91-9000000005',
      role: 'surveyor',
      status: 'active',
    },
  })

  const govt = await db.user.create({
    data: {
      email: 'govt@property.com',
      password,
      firstName: 'Sunita',
      lastName: 'Patel',
      phone: '+91-9000000006',
      role: 'government',
      status: 'active',
    },
  })

  console.log('✅ Users created')

  // ─── PROFILES ────────────────────────────────────────────────────────
  await db.profile.createMany({
    data: [
      {
        userId: admin.id,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        bio: 'System administrator',
      },
      {
        userId: buyer.id,
        address: '12, Green Park',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110016',
        country: 'India',
        bio: 'Looking for a dream home in a good locality.',
      },
      {
        userId: seller.id,
        address: '45, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400050',
        country: 'India',
        bio: 'Property owner and real estate investor.',
      },
      {
        userId: agent.id,
        licenseNumber: 'MH-RE-2021-0042',
        brokerageName: 'SkyLine Realty',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        bio: 'Experienced real estate agent with 8+ years.',
      },
      {
        userId: surveyor.id,
        licenseNumber: 'SRV-2019-0088',
        city: 'Pune',
        state: 'Maharashtra',
        country: 'India',
        bio: 'Certified land surveyor specialising in residential boundaries.',
      },
      {
        userId: govt.id,
        city: 'New Delhi',
        state: 'Delhi',
        country: 'India',
        bio: 'Government official handling property registrations.',
      },
    ],
  })

  console.log('✅ Profiles created')

  // ─── PROPERTIES ──────────────────────────────────────────────────────
  const p1 = await db.property.create({
    data: {
      ownerId: seller.id,
      title: '3 BHK Apartment in Bandra',
      description: 'Spacious 3 BHK apartment with sea view, modular kitchen and covered parking.',
      location: 'Bandra West, Mumbai',
      price: 22500000,
      status: 'active',
      beds: 3,
      baths: 2,
      area: 1450,
      listingType: 'apartment',
      features: JSON.stringify(['sea view', 'modular kitchen', 'gym', 'swimming pool', 'covered parking']),
      imageUrl: '/img1.jpeg',
    },
  })

  const p2 = await db.property.create({
    data: {
      ownerId: seller.id,
      title: '2 BHK Flat in Powai',
      description: 'Modern 2 BHK flat near Hiranandani Gardens with all amenities.',
      location: 'Powai, Mumbai',
      price: 14800000,
      status: 'active',
      beds: 2,
      baths: 2,
      area: 1050,
      listingType: 'apartment',
      features: JSON.stringify(['lake view', 'clubhouse', 'security', 'power backup']),
      imageUrl: '/img2.jpeg',
    },
  })

  const p3 = await db.property.create({
    data: {
      ownerId: seller.id,
      title: 'Commercial Office Space in BKC',
      description: 'Premium office space in Bandra Kurla Complex, fully furnished.',
      location: 'BKC, Mumbai',
      price: 55000000,
      status: 'active',
      beds: 0,
      baths: 3,
      area: 3200,
      listingType: 'commercial',
      features: JSON.stringify(['fully furnished', 'server room', 'conference halls', 'cafeteria']),
      imageUrl: '/img3.jpeg',
    },
  })

  const p4 = await db.property.create({
    data: {
      ownerId: seller.id,
      title: '4 BHK Villa in Lonavala',
      description: 'Luxurious villa with private pool, garden and mountain views.',
      location: 'Lonavala, Pune',
      price: 38000000,
      status: 'pending',
      beds: 4,
      baths: 4,
      area: 4200,
      listingType: 'villa',
      features: JSON.stringify(['private pool', 'garden', 'mountain view', 'home theatre', 'modular kitchen']),
      imageUrl: '/img4.jpeg',
    },
  })

  const p5 = await db.property.create({
    data: {
      ownerId: seller.id,
      title: 'Agricultural Land in Nashik',
      description: '5 acres of fertile agricultural land near highway with water source.',
      location: 'Nashik, Maharashtra',
      price: 9500000,
      status: 'active',
      beds: 0,
      baths: 0,
      area: 21780,
      listingType: 'land',
      features: JSON.stringify(['water source', 'highway access', 'fertile soil', 'electricity connection']),
      imageUrl: '/img5.jpeg',
    },
  })

  console.log('✅ Properties created')

  // ─── INQUIRIES ───────────────────────────────────────────────────────
  await db.inquiry.createMany({
    data: [
      {
        propertyId: p1.id,
        userId: buyer.id,
        agentId: agent.id,
        status: 'qualified',
        priority: 'high',
        notes: 'Buyer is very interested. Site visit scheduled.',
        nextFollowUp: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p2.id,
        userId: buyer.id,
        agentId: agent.id,
        status: 'contacted',
        priority: 'medium',
        notes: 'Buyer wants more photos of the kitchen.',
      },
      {
        propertyId: p3.id,
        userId: buyer.id,
        status: 'new',
        priority: 'low',
        notes: 'Enquiry via website.',
      },
    ],
  })

  console.log('✅ Inquiries created')

  // ─── DOCUMENTS ───────────────────────────────────────────────────────
  await db.document.createMany({
    data: [
      {
        title: 'Aadhaar Card - Rahul Sharma',
        url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        type: 'identity',
        status: 'verified',
        userId: buyer.id,
      },
      {
        title: 'Title Deed - Bandra Apartment',
        url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        type: 'title_deed',
        status: 'verified',
        propertyId: p1.id,
        userId: seller.id,
      },
      {
        title: 'Sale Agreement - Powai Flat',
        url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        type: 'contract',
        status: 'pending',
        propertyId: p2.id,
        userId: seller.id,
      },
      {
        title: 'Survey Report - BKC Office',
        url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
        type: 'survey_report',
        status: 'verified',
        propertyId: p3.id,
        userId: surveyor.id,
      },
    ],
  })

  console.log('✅ Documents created')

  // ─── COMMISSION RECORDS ───────────────────────────────────────────────
  await db.commissionRecord.createMany({
    data: [
      {
        agentId: agent.id,
        propertyId: p1.id,
        amount: 450000,
        rate: 2,
        status: 'approved',
        remarks: 'Commission approved after buyer qualification.',
      },
      {
        agentId: agent.id,
        propertyId: p2.id,
        amount: 296000,
        rate: 2,
        status: 'pending',
        remarks: 'Awaiting deal closure.',
      },
    ],
  })

  console.log('✅ Commission records created')

  // ─── GOVT SERVICE REQUESTS ────────────────────────────────────────────
  await db.govtServiceRequest.createMany({
    data: [
      {
        userId: seller.id,
        propertyId: p1.id,
        serviceType: 'mutation',
        status: 'processing',
        fee: 5000,
        notes: 'Property mutation after sale agreement.',
        metadata: JSON.stringify({ applicationId: 'MUT-2024-10423' }),
      },
      {
        userId: seller.id,
        propertyId: p4.id,
        serviceType: 'title_deed',
        status: 'pending',
        fee: 12000,
        notes: 'Title deed registration for villa.',
      },
    ],
  })

  console.log('✅ Govt service requests created')

  // ─── CHAT CONVERSATIONS ───────────────────────────────────────────────
  const conv1 = await db.chatConversation.create({
    data: {
      type: 'direct',
      title: 'Buyer ↔ Agent',
      participants: JSON.stringify([buyer.id, agent.id]),
    },
  })

  const conv2 = await db.chatConversation.create({
    data: {
      type: 'group',
      title: 'Property Team',
      participants: JSON.stringify([seller.id, agent.id, surveyor.id]),
    },
  })

  await db.chatMessage.createMany({
    data: [
      {
        conversationId: conv1.id,
        senderId: buyer.id,
        type: 'text',
        content: 'Hi, I am interested in the Bandra apartment. Can we schedule a visit?',
      },
      {
        conversationId: conv1.id,
        senderId: agent.id,
        type: 'text',
        content: 'Sure! How about Saturday at 11 AM? The owner will also be present.',
      },
      {
        conversationId: conv1.id,
        senderId: buyer.id,
        type: 'text',
        content: 'Saturday works for me. Please confirm the address.',
      },
      {
        conversationId: conv2.id,
        senderId: agent.id,
        type: 'text',
        content: 'Team, the survey for BKC office is scheduled for next Wednesday.',
      },
      {
        conversationId: conv2.id,
        senderId: surveyor.id,
        type: 'text',
        content: 'Confirmed. I will need the floor plans beforehand.',
      },
    ],
  })

  console.log('✅ Chat conversations and messages created')

  // ─── SURVEY TASKS ─────────────────────────────────────────────────────
  await db.surveyTask.createMany({
    data: [
      {
        surveyorId: surveyor.id,
        propertyId: p3.id,
        title: 'Boundary Survey - BKC Office',
        taskType: 'boundary',
        status: 'completed',
        priority: 'high',
        compensation: 15000,
        rating: 4.5,
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        surveyorId: surveyor.id,
        propertyId: p1.id,
        title: 'Site Visit - Bandra Apartment',
        taskType: 'site_visit',
        status: 'in_progress',
        priority: 'medium',
        compensation: 5000,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      {
        surveyorId: surveyor.id,
        propertyId: p5.id,
        title: 'Measurement Survey - Nashik Land',
        taskType: 'measurement',
        status: 'assigned',
        priority: 'low',
        compensation: 8000,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    ],
  })

  console.log('✅ Survey tasks created')

  // ─── CRM ─────────────────────────────────────────────────────────────
  const contact1 = await db.cRMContact.create({
    data: {
      userId: agent.id,
      name: 'Vikram Desai',
      email: 'vikram.desai@email.com',
      phone: '+91-9811223344',
      type: 'lead',
      source: 'website',
      status: 'active',
      notes: 'Interested in commercial properties around BKC.',
    },
  })

  const contact2 = await db.cRMContact.create({
    data: {
      userId: agent.id,
      name: 'Meera Joshi',
      email: 'meera.joshi@email.com',
      phone: '+91-9823344556',
      type: 'client',
      source: 'referral',
      status: 'active',
      notes: 'Repeat client. Bought 2 flats through us.',
    },
  })

  await db.cRMContact.createMany({
    data: [
      {
        userId: agent.id,
        name: 'Rohit Kapoor',
        email: 'rohit.kapoor@email.com',
        phone: '+91-9834455667',
        type: 'lead',
        source: 'cold_call',
        status: 'active',
      },
      {
        userId: agent.id,
        name: 'Nisha Verma',
        email: 'nisha.verma@email.com',
        phone: '+91-9845566778',
        type: 'vendor',
        source: 'social_media',
        status: 'active',
      },
    ],
  })

  const deal1 = await db.cRMDeal.create({
    data: {
      userId: agent.id,
      contactId: contact1.id,
      propertyId: p3.id,
      title: 'BKC Office Sale',
      stage: 'negotiation',
      value: 55000000,
      notes: 'Client wants 5% discount. Counter-offer pending.',
      closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  })

  const deal2 = await db.cRMDeal.create({
    data: {
      userId: agent.id,
      contactId: contact2.id,
      propertyId: p1.id,
      title: 'Bandra Apartment Purchase',
      stage: 'proposal',
      value: 22500000,
      notes: 'Loan pre-approved. Agreement drafting in progress.',
      closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })

  await db.cRMActivity.createMany({
    data: [
      {
        userId: agent.id,
        contactId: contact1.id,
        dealId: deal1.id,
        type: 'meeting',
        title: 'Site visit to BKC office',
        notes: 'Client appreciated the space but negotiated price.',
        status: 'completed',
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: agent.id,
        contactId: contact1.id,
        dealId: deal1.id,
        type: 'call',
        title: 'Follow-up call on BKC deal',
        notes: 'Client requested detailed cost breakdown.',
        status: 'pending',
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
      {
        userId: agent.id,
        contactId: contact2.id,
        dealId: deal2.id,
        type: 'email',
        title: 'Send agreement draft to Meera',
        notes: 'Draft to be reviewed by both parties.',
        status: 'pending',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
      {
        userId: agent.id,
        contactId: contact2.id,
        type: 'note',
        title: 'Meera prefers properties near schools',
        notes: 'Noted for future listings.',
        status: 'completed',
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    ],
  })

  console.log('✅ CRM contacts, deals, and activities created')

  // ─── SERVICES ────────────────────────────────────────────────────────
  await db.service.createMany({
    data: [
      {
        slug: 'land-verification',
        title: 'Land Verification',
        description: 'Get your land verified by our certified experts. On-ground verification with legal document check.',
        icon: 'ShieldCheck',
        features: ['Document Verification', 'On-Ground Survey', 'Legal Check', 'Risk Assessment', 'Raj Verified Certificate'],
        href: '/services/land-verification',
        color: 'bg-primary/10 text-primary',
      },
      {
        slug: 'government-services',
        title: 'Government Services',
        description: 'Hassle-free government services including mutation, Jamabandi, registry support and more.',
        icon: 'Landmark',
        features: ['Mutation', 'Jamabandi', 'Khasra', 'Dakhil Kharij', 'Land Tax Receipt', 'Registry Support'],
        href: '/services/government-services',
        color: 'bg-accent/10 text-accent',
      },
      {
        slug: 'buy-sell-property',
        title: 'Buy / Sell Property',
        description: 'List your property or find your dream home. End-to-end support from listing to registration.',
        icon: 'Home',
        features: ['Property Listing', 'Buyer Matching', 'Negotiation Support', 'Legal Documentation', 'Registration Assistance'],
        href: '/services/buy-sell-property',
        color: 'bg-chart-3/10 text-chart-3',
      },
    ],
  })

  // ─── GOVT SERVICES CATALOGUE ──────────────────────────────────────────
  await db.govtService.createMany({
    data: [
      { slug: 'RTA', name: 'RTA Registration', fee: 4999, estimatedDays: 10, category: 'Registration & Deeds', description: 'Transfer of motor vehicle ownership and registering of new vehicles.' },
      { slug: 'mutation', name: 'Property Mutation', fee: 2999, estimatedDays: 21, category: 'Registration & Deeds', description: 'Transfer of land ownership records in government revenue department.' },
      { slug: 'tax_assessment', name: 'Property Tax Assessment', fee: 999, estimatedDays: 7, category: 'Tax & Finance', description: 'Assessment of property tax liability and generating property ID.' },
      { slug: 'TDS', name: 'TDS Compliance', fee: 1499, estimatedDays: 5, category: 'Tax & Finance', description: 'Filing TDS on property sale/purchase transaction.' },
      { slug: 'income_tax', name: 'Income Tax NOC', fee: 1999, estimatedDays: 14, category: 'Tax & Finance', description: 'Obtaining No Objection Certificate from Income Tax Department.' },
      { slug: 'land_record', name: 'Land Record Extract (Jamabandi)', fee: 499, estimatedDays: 3, category: 'Land Records', description: 'Record of rights showing ownership details and land classification.' },
      { slug: 'title_deed', name: 'Title Deed Verification', fee: 2499, estimatedDays: 15, category: 'Legal & Documentation', description: 'Complete verification of original title deed documents.' },
      { slug: 'lease_deed', name: 'Lease Deed Registration', fee: 3999, estimatedDays: 20, category: 'Legal & Documentation', description: 'Registration of commercial or residential lease deeds.' },
      { slug: 'partition_deed', name: 'Partition Deed', fee: 3499, estimatedDays: 30, category: 'Legal & Documentation', description: 'Drafting and registering partition deed for family properties.' },
      { slug: 'gift_deed', name: 'Gift Deed Registration', fee: 2999, estimatedDays: 15, category: 'Legal & Documentation', description: 'Drafting and registration of gift deeds between relatives.' },
      { slug: 'POA', name: 'Power of Attorney', fee: 1999, estimatedDays: 10, category: 'Legal & Documentation', description: 'Special or General Power of Attorney drafting and notarisation.' },
      { slug: 'GPA', name: 'General Power of Attorney', fee: 2499, estimatedDays: 12, category: 'Legal & Documentation', description: 'GPA creation and registration for managing assets.' },
      { slug: 'NOC', name: 'No Objection Certificate', fee: 1499, estimatedDays: 7, category: 'Certificates', description: 'NOC from local authorities or fire department.' },
      { slug: 'encumbrance', name: 'Encumbrance Certificate', fee: 999, estimatedDays: 5, category: 'Certificates', description: 'Obtaining certificate proving property is free from liabilities.' },
      { slug: 'khata', name: 'Khata Transfer', fee: 1999, estimatedDays: 21, category: 'Land Records', description: 'Khata registration and transfer for property ownership.' },
    ],
  })

  console.log('✅ Services and GovtServices created')

  // ─── TESTIMONIALS ───────────────────────────────────────────────────
  await db.testimonial.createMany({
    data: [
      {
        name: 'Rajesh Sharma',
        location: 'Ranchi',
        text: 'Raj Real Estate made my land verification process smooth and transparent. Got my Raj Verified certificate within a week!',
        rating: 5,
        isApproved: true,
      },
      {
        name: 'Priya Sinha',
        location: 'Jamshedpur',
        text: 'I sold my property through their platform. The entire process was hassle-free and they found a genuine buyer quickly.',
        rating: 5,
        isApproved: true,
      },
      {
        name: 'Amit Patel',
        location: 'Bokaro',
        text: 'Their government services team helped me with mutation and Jamabandi. Saved me weeks of running around offices.',
        rating: 4,
        isApproved: true,
      },
    ],
  })

  console.log('✅ Testimonials created')

  // ─── HOW IT WORKS ───────────────────────────────────────────────────
  await db.howItWorksStep.createMany({
    data: [
      { stepNumber: 1, title: 'Submit Request', description: 'Tell us what you need - verification, property listing, or government service.' },
      { stepNumber: 2, title: 'Document Upload', description: 'Upload required documents securely through our platform.' },
      { stepNumber: 3, title: 'Expert Review', description: 'Our verified experts review documents and conduct on-ground verification.' },
      { stepNumber: 4, title: 'Get Results', description: 'Receive your verified report, certificate, or completed service.' },
    ],
  })

  console.log('✅ How It Works created')

  // ─── BLOG POSTS ─────────────────────────────────────────────────────
  await db.blogPost.createMany({
    data: [
      {
        slug: 'understanding-land-mutation',
        title: 'Understanding Land Mutation in Jharkhand',
        excerpt: 'A comprehensive guide to the land mutation process, required documents, and timelines.',
        content: 'Land mutation is the process of changing the title ownership of a property...',
        category: 'Legal',
        author: 'Raj Legal Team',
        date: new Date('2026-02-15'),
      },
      {
        slug: '5-things-to-check-before-buying',
        title: '5 Things to Check Before Buying Land',
        excerpt: 'Essential due diligence steps every buyer must follow before purchasing land in India.',
        content: '1. Title Deed. 2. Encumbrance Certificate...',
        category: 'Buying Guide',
        author: 'Raj Verification Team',
        date: new Date('2026-02-10'),
      },
      {
        slug: 'government-services-made-easy',
        title: 'Government Services Made Easy',
        excerpt: 'How digital platforms are simplifying access to revenue department services.',
        content: 'Gone are the days of standing in long queues...',
        category: 'Services',
        author: 'Raj Operations',
        date: new Date('2026-02-05'),
      },
    ],
  })

  console.log('✅ Blog Posts created')

  // ─── NOTIFICATIONS ──────────────────────────────────────────────────
  await db.notification.createMany({
    data: [
      {
        userId: seller.id,
        title: 'Verification Complete',
        message: 'Your land verification for Plot #45 is complete.',
        read: false,
      },
      {
        userId: seller.id,
        title: 'New Buyer Request',
        message: 'Vikash Kumar is interested in your 3BHK Villa.',
        read: false,
      },
      {
        userId: seller.id,
        title: 'Payment Received',
        message: 'Payment of Rs 2,999 received for verification service.',
        read: true,
      },
      {
        userId: seller.id,
        title: 'Document Updated',
        message: 'Sale deed has been updated by legal team.',
        read: true,
      },
    ],
  })

  console.log('✅ Notifications created')

  // ─── TOUR BOOKINGS ───────────────────────────────────────────────────
  await db.tourBooking.createMany({
    data: [
      {
        propertyId: p1.id,
        userId: buyer.id,
        date: '2026-06-07',
        time: '11:00 AM',
        status: 'confirmed',
        notes: 'Please bring ID proof.',
      },
      {
        propertyId: p2.id,
        userId: buyer.id,
        date: '2026-06-10',
        time: '3:00 PM',
        status: 'pending',
        notes: 'First-time buyer. Agent to accompany.',
      },
      {
        propertyId: p4.id,
        userId: buyer.id,
        date: '2026-06-14',
        time: '10:00 AM',
        status: 'pending',
      },
    ],
  })

  console.log('✅ Tour bookings created')


  console.log('')
  console.log('🎉 Seeding complete!')
  console.log('─────────────────────────────────────────────')
  console.log('  Test credentials (all passwords: Password@123)')
  console.log('  admin@property.com     → admin')
  console.log('  buyer@property.com     → user')
  console.log('  seller@property.com    → user')
  console.log('  agent@property.com     → agent')
  console.log('  surveyor@property.com  → surveyor')
  console.log('  govt@property.com      → government')
  console.log('─────────────────────────────────────────────')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
