import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function getHashedPassword(password: string) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

// Meaningful Dummy Data Arrays
const PROPERTIES = [
  { title: "3 BHK Premium Apartment in Morabadi", location: "Morabadi, Ranchi, Jharkhand", price: 8500000, beds: 3, baths: 3, area: 1850, type: "sale", img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800", desc: "A beautifully designed 3 BHK apartment located in the prime area of Morabadi, featuring modular kitchen, spacious balconies, and 24/7 security." },
  { title: "2 BHK Flat with City View", location: "Kanke Road, Ranchi, Jharkhand", price: 5500000, beds: 2, baths: 2, area: 1200, type: "sale", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800", desc: "Ready to move 2 BHK flat on Kanke Road with excellent connectivity, vitrified tiles, and designated covered parking." },
  { title: "Fully Furnished Office Space", location: "Main Road, Ranchi, Jharkhand", price: 45000, beds: 0, baths: 2, area: 2500, type: "rent", img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800", desc: "Prime commercial office space for rent. Fully furnished with 15 workstations, a conference room, and central AC." },
  { title: "4 BHK Duplex Villa in Harmu", location: "Harmu Housing Colony, Ranchi, Jharkhand", price: 12500000, beds: 4, baths: 4, area: 3200, type: "sale", img: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=800", desc: "Luxurious 4 BHK duplex villa featuring a private garden, premium fittings, and a peaceful residential neighborhood." },
  { title: "10 Decimal Residential Land", location: "Bariatu, Ranchi, Jharkhand", price: 6000000, beds: 0, baths: 0, area: 4356, type: "sale", img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800", desc: "Corner plot measuring 10 decimals suitable for building a large family home or an apartment complex." },
  { title: "Cozy 1 BHK for Rent", location: "Lalpur, Ranchi, Jharkhand", price: 12000, beds: 1, baths: 1, area: 650, type: "rent", img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800", desc: "Perfect for students or bachelors. A semi-furnished 1 BHK apartment close to colleges and markets in Lalpur." },
  { title: "Independent House with Garden", location: "Doranda, Ranchi, Jharkhand", price: 9500000, beds: 3, baths: 2, area: 2200, type: "sale", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800", desc: "Spacious independent house located in the heart of Doranda. Includes a beautiful front garden and a terrace." },
  { title: "Retail Shop on Ground Floor", location: "Hinoo, Ranchi, Jharkhand", price: 35000, beds: 0, baths: 1, area: 800, type: "rent", img: "https://images.unsplash.com/photo-1555636222-cae831e670b3?auto=format&fit=crop&q=80&w=800", desc: "High footfall retail space available for rent on the main Hinoo road. Ideal for a boutique or a small cafe." },
  { title: "Premium 3 BHK near Airport", location: "Birsa Chowk, Ranchi, Jharkhand", price: 7800000, beds: 3, baths: 3, area: 1650, type: "sale", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800", desc: "Newly constructed 3 BHK apartment just 10 minutes from Birsa Munda Airport. Premium society with club house and pool." },
  { title: "Warehouse Facility", location: "Namkum Industrial Area, Ranchi", price: 150000, beds: 0, baths: 2, area: 10000, type: "rent", img: "https://images.unsplash.com/photo-1586528116311-ad8ed7fc51f7?auto=format&fit=crop&q=80&w=800", desc: "Large warehouse space with high ceilings and heavy vehicle access. Perfect for logistics or storage businesses." },
]

const GOVT_SERVICES = [
  { name: "Mutation (Dakhil Kharij)", desc: "Apply for land mutation after purchasing a new property to update government records.", fee: 2500, days: 30, category: "Land Records" },
  { name: "Land Measurement (Mapi)", desc: "Official land measurement by a government-approved Amin to settle boundary disputes.", fee: 5000, days: 15, category: "Survey" },
  { name: "LPC Issuance", desc: "Get a Land Possession Certificate required for taking agricultural or home loans.", fee: 1500, days: 10, category: "Certificates" },
  { name: "Registry Deed Copy", desc: "Request a certified copy of your property's sale deed from the registrar's office.", fee: 800, days: 7, category: "Documents" },
  { name: "Property Tax Payment", desc: "Pay your holding tax and municipal corporation dues seamlessly.", fee: 500, days: 2, category: "Taxes" },
]

const TESTIMONIALS = [
  { name: "Ramesh Kumar", location: "Ranchi", text: "Finding a home in Morabadi was so easy with this platform. The legal verification gave us complete peace of mind.", rating: 5 },
  { name: "Sneha Singh", location: "Jamshedpur", text: "I rented out my flat within a week. The tenant screening process is top-notch. Highly recommended!", rating: 4 },
  { name: "Prakash Munda", location: "Khunti", text: "The mutation service saved me numerous trips to the circle office. Very professional team.", rating: 5 },
  { name: "Amitabh Verma", location: "Dhanbad", text: "Excellent collection of commercial properties. Found the perfect office space for my startup.", rating: 4 },
  { name: "Priya Das", location: "Bokaro", text: "Their home loan assistance team is fantastic. They negotiated a much better rate than I was getting directly.", rating: 5 },
]

const BLOGS = [
  { slug: "emerging-areas-ranchi", title: "Top 5 Emerging Areas to Invest in Ranchi in 2026", excerpt: "Discover the fast-growing neighborhoods in Ranchi that promise high returns on real estate investment.", category: "Market Trends" },
  { slug: "rera-jharkhand", title: "Understanding RERA Guidelines in Jharkhand", excerpt: "A complete buyer's guide to how RERA protects your rights when buying a new apartment.", category: "Legal" },
  { slug: "home-loan-rates", title: "Comparing Home Loan Interest Rates", excerpt: "An updated comparison of the current home loan interest rates offered by major Indian banks.", category: "Finance" },
  { slug: "first-time-buyer", title: "First-Time Home Buyer's Checklist", excerpt: "Everything you need to check, from hidden charges to location amenities, before buying your first house.", category: "Guide" },
  { slug: "interior-trends", title: "Minimalist Interior Trends for Small Flats", excerpt: "How to make your 2 BHK apartment look spacious and elegant using minimalist design principles.", category: "Lifestyle" },
]

const ROLES_TO_SEED = ['user', 'agent', 'surveyor', 'government', 'govt-partner', 'team']
const NAMES = ['Ankit', 'Kavita', 'Rajat', 'Pooja', 'Vikram', 'Anjali', 'Manish', 'Suman', 'Rohan', 'Snehal']
const LAST_NAMES = ['Kumar', 'Sharma', 'Singh', 'Verma', 'Patel', 'Das', 'Gupta', 'Mehta']

async function main() {
  console.log('🌱 Starting database seed (without deleting old data)...')

  const passwordHash = await getHashedPassword('Password@123')
  const seededUsers = []

  console.log('👤 Seeding 3 users per role...')
  for (const role of ROLES_TO_SEED) {
    for (let i = 1; i <= 3; i++) {
      const randomName = NAMES[Math.floor(Math.random() * NAMES.length)]
      const email = `demo_${role}${i}@bharatbhoomi.com`
      
      const user = await db.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          password: passwordHash,
          firstName: randomName,
          lastName: LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)],
          role: (role.toUpperCase()) as any,
          phone: `+91 9${Math.floor(Math.random() * 900000000) + 100000000}`,
          status: 'active'
        }
      })
      
      await db.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          bio: `Professional ${role} using Bharat Bhoomi.`,
          city: 'Ranchi',
          state: 'Jharkhand',
          country: 'India',
        }
      })

      seededUsers.push(user)
    }
  }
  
  const adminUser = await db.user.upsert({
    where: { email: 'admin@rajrealestate.com' },
    update: {},
    create: {
      email: 'admin@rajrealestate.com',
      password: passwordHash,
      firstName: 'Raj',
      lastName: 'Kumar',
      role: 'ADMIN' as any,
      status: 'active'
    }
  })
  
  await db.profile.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: { userId: adminUser.id, city: 'Ranchi', country: 'India' }
  })
  seededUsers.push(adminUser)

  const sellerUsers = seededUsers.filter(u => (u.role as string) === 'USER' || (u.role as string) === 'user')
  const agentUsers = seededUsers.filter(u => (u.role as string) === 'AGENT' || (u.role as string) === 'agent')
  const surveyorUsers = seededUsers.filter(u => (u.role as string) === 'SURVEYOR' || (u.role as string) === 'surveyor')
  const buyerUsers = seededUsers.filter(u => (u.role as string) === 'USER' || (u.role as string) === 'user')
  const teamUsers = seededUsers.filter(u => (u.role as string) === 'TEAM' || (u.role as string) === 'ADMIN' || (u.role as string) === 'admin')

  console.log('🏠 Seeding properties...')
  const createdProperties = []
  for (let i = 0; i < PROPERTIES.length; i++) {
    const p = PROPERTIES[i]
    const owner = sellerUsers[Math.floor(Math.random() * sellerUsers.length)]
    
    const prop = await db.property.create({
      data: {
        ownerId: owner.id,
        title: p.title,
        location: p.location,
        price: p.price,
        beds: p.beds,
        baths: p.baths,
        area: p.area,
        listingType: p.title.includes('Villa') ? 'Villa' : p.title.includes('Land') ? 'Land' : p.title.includes('Office') || p.title.includes('Warehouse') || p.title.includes('Shop') ? 'Commercial' : p.title.includes('House') ? 'Duplex' : 'Apartment',
        purpose: p.type,
        status: i % 4 === 0 ? 'pending' : 'approved',
        imageUrl: p.img,
        imageUrls: [p.img],
        description: p.desc,
      }
    })
    createdProperties.push(prop)
  }

  console.log('💬 Seeding meaningful features...')
  for (let i = 0; i < 5; i++) {
    const govtSrv = GOVT_SERVICES[i]
    try {
      await db.govtService.upsert({
        where: { slug: `govt-service-${i}` },
        update: {},
        create: {
          slug: `govt-service-${i}`,
          name: govtSrv.name,
          description: govtSrv.desc,
          fee: govtSrv.fee,
          estimatedDays: govtSrv.days,
          category: govtSrv.category,
        }
      })
    } catch(e) {}

    const testm = TESTIMONIALS[i]
    try {
      await db.testimonial.create({
        data: {
          name: testm.name,
          location: testm.location,
          text: testm.text,
          rating: testm.rating,
          isApproved: true,
        }
      })
    } catch(e) {}

    const blog = BLOGS[i]
    try {
      await db.blogPost.upsert({
        where: { slug: blog.slug },
        update: {},
        create: {
          slug: blog.slug,
          title: blog.title,
          excerpt: blog.excerpt,
          content: `Detailed content for ${blog.title}. This covers all aspects of the topic extensively for our readers.`,
          category: blog.category,
          authorId: adminUser.id,
          date: new Date(Date.now() - i * 86400000 * 5),
        }
      })
    } catch(e) {}
  }

  console.log('🔗 Seeding advanced relations and remaining models...')
  
  for (let i = 0; i < 5; i++) {
    const randomBuyer = buyerUsers[Math.floor(Math.random() * buyerUsers.length)]
    const randomAgent = agentUsers[Math.floor(Math.random() * agentUsers.length)]
    const randomSurveyor = surveyorUsers[Math.floor(Math.random() * surveyorUsers.length)]
    const randomProp = createdProperties[Math.floor(Math.random() * createdProperties.length)]
    const randomTeam = teamUsers[Math.floor(Math.random() * teamUsers.length)]

    // Inquiry
    const isQual = i % 2 === 0;
    const isConn = i % 3 !== 0;
    const lStatus = i === 0 ? 'new' : i === 1 ? 'contacted' : i === 2 ? 'qualified' : i === 3 ? 'new' : 'resolved';
    
    const inquiry = await db.inquiry.create({
      data: {
        propertyId: randomProp.id,
        userId: randomBuyer.id,
        status: i % 2 === 0 ? 'resolved' : 'new',
        priority: 'medium',
        notes: `Interested in a site visit this weekend.`,
        leadStatus: lStatus,
        isQualified: isQual,
        isConnected: isConn,
      }
    })

    // LeadAssignment
    await db.leadAssignment.create({
      data: {
        inquiryId: inquiry.id,
        agentId: randomAgent.id,
        assignedById: adminUser.id,
        status: 'active',
        notes: 'Please follow up asap.'
      }
    })

    // FollowUp
    await db.followUp.create({
      data: {
        inquiryId: inquiry.id,
        assignedToId: randomAgent.id,
        type: 'call',
        scheduledAt: new Date(Date.now() + 86400000),
        status: 'pending'
      }
    })

    // SurveyTask
    await db.surveyTask.create({
      data: {
        surveyorId: randomSurveyor.id,
        propertyId: randomProp.id,
        title: `Verify details for ${randomProp.title}`,
        taskType: 'Verification',
        status: 'assigned',
        compensation: 1500,
      }
    })

    // CommissionRecord
    await db.commissionRecord.create({
      data: {
        agentId: randomAgent.id,
        propertyId: randomProp.id,
        amount: Math.floor(randomProp.price * 0.02),
        rate: 2.0,
        status: 'pending',
      }
    })

    // GovtServiceRequest
    const govtReq = await db.govtServiceRequest.create({
      data: {
        userId: randomBuyer.id,
        propertyId: randomProp.id,
        serviceType: `govt-service-${i}`,
        status: 'processing',
        fee: GOVT_SERVICES[i].fee,
        assignedToId: teamUsers[0].id
      }
    })

    // TourBooking
    await db.tourBooking.create({
      data: {
        propertyId: randomProp.id,
        userId: randomBuyer.id,
        date: new Date(Date.now() + i * 86400000 * 2).toISOString(),
        time: "10:30 AM",
        status: 'pending',
      }
    })
    
    // Document
    await db.document.create({
      data: {
        title: `ID Proof for ${randomBuyer.firstName}`,
        url: `https://example.com/doc${i}.pdf`,
        type: `Identity`,
        status: 'approved',
        userId: randomBuyer.id
      }
    })

    // ChatConversation & ChatMessage
    const conversation = await db.chatConversation.create({
      data: {
        title: `Query regarding ${randomProp.title}`,
        participants: `${randomBuyer.id},${randomAgent.id}`,
        type: 'direct'
      }
    })
    await db.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: randomBuyer.id,
        content: `Hi, is ${randomProp.title} still available?`
      }
    })
    await db.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: randomAgent.id,
        content: `Yes it is! Would you like to schedule a visit?`
      }
    })

    // AdminTask
    await db.adminTask.create({
      data: {
        title: `Review Property Listing ${randomProp.id}`,
        description: 'Check images and pricing before approval.',
        assignedToId: randomTeam.id,
        priority: 'high'
      }
    })

    // Notification
    await db.notification.create({
      data: {
        userId: randomBuyer.id,
        title: 'Welcome!',
        message: 'Welcome to Bharat Bhoomi!',
        type: 'info'
      }
    })

    // UserActivityLog
    await db.userActivityLog.create({
      data: {
        userId: randomBuyer.id,
        action: 'auth.login',
        details: '{"device": "web"}',
        ipAddress: '192.168.1.1'
      }
    })

    // Transaction
    await db.transaction.create({
      data: {
        userId: randomBuyer.id,
        amount: 500,
        type: 'Verification Fee',
        status: 'Paid',
        method: 'UPI'
      }
    })

    // AgentLead
    await db.agentLead.create({
      data: {
        agentId: randomAgent.id,
        name: `Guest User ${i}`,
        interest: `Looking for 2BHK in Ranchi`,
        budget: `50L - 80L`,
        status: 'New'
      }
    })

    // ContactRequest
    await db.contactRequest.create({
      data: {
        name: `Website Visitor ${i}`,
        phone: `+91 987654321${i}`,
        email: `visitor${i}@example.com`,
        message: `I want to sell my property.`,
        type: 'Contact'
      }
    })

    // AuditLog
    await db.auditLog.create({
      data: {
        userId: adminUser.id,
        action: 'property.approved',
        entityType: 'property',
        entityId: randomProp.id,
        details: '{"approvedBy": "Admin"}'
      }
    })

    // PayoutRequest
    await db.payoutRequest.create({
      data: {
        surveyorId: randomSurveyor.id,
        amount: 3000,
        status: 'pending',
        notes: 'Monthly payout'
      }
    })

    // PropertyNote
    await db.propertyNote.create({
      data: {
        propertyId: randomProp.id,
        authorId: randomAgent.id,
        content: 'Property seems well maintained. Owner is motivated to sell.'
      }
    })

    // Case, CaseTransfer, CaseActivityLog
    const kase = await db.case.create({
      data: {
        title: `Verification for ${randomProp.title}`,
        description: 'Needs physical survey.',
        caseType: 'PROPERTY_VERIFICATION',
        priority: 'MEDIUM',
        createdBy: randomBuyer.id,
        currentAssignee: randomTeam.id,
        currentRole: 'LEAD_EXECUTIVE',
        status: 'ASSIGNED',
        propertyId: randomProp.id
      }
    })

    await db.caseTransfer.create({
      data: {
        caseId: kase.id,
        fromUserId: adminUser.id,
        toUserId: randomTeam.id,
        fromRole: 'ADMIN',
        toRole: 'LEAD_EXECUTIVE',
        remarks: 'Please start verification.',
        transferType: 'TRANSFER'
      }
    })

    await db.caseActivityLog.create({
      data: {
        caseId: kase.id,
        userId: adminUser.id,
        action: 'STATUS_CHANGED',
        oldValue: 'CREATED',
        newValue: 'ASSIGNED'
      }
    })
  }

  // Permission for admin
  try {
    await db.permission.upsert({
      where: { userId: adminUser.id },
      update: {},
      create: {
        userId: adminUser.id,
        permissions: ['crm.view', 'crm.leads.edit', 'crm.notes.add', 'crm.followups.manage', 'admin.full']
      }
    })
  } catch(e) {}

  // SiteSettings
  const existingSettings = await db.siteSettings.findFirst()
  if (!existingSettings) {
    await db.siteSettings.create({
      data: {
        logoUrl: '/logo.png',
        phone: '+91 98765 43210',
        email: 'info@rajrealestate.com',
        address: 'Ranchi, Jharkhand, India',
      }
    })
  }

  console.log('📝 Seeding How It Works & Services (Upserts)...')
  const howItWorksData = [
    { stepNumber: 1, title: 'Submit Request', description: 'Tell us what you need' },
    { stepNumber: 2, title: 'Document Upload', description: 'Upload securely' },
    { stepNumber: 3, title: 'Expert Review', description: 'We review it' },
    { stepNumber: 4, title: 'Get Results', description: 'Receive your report' }
  ]
  for (const step of howItWorksData) {
    try {
      await db.howItWorksStep.upsert({
        where: { stepNumber: step.stepNumber },
        update: {},
        create: step
      })
    } catch(e) {
      // In case no unique constraint on stepNumber exists, fallback
      try {
        await db.howItWorksStep.create({ data: step })
      } catch(inner) {}
    }
  }

  const servicesData = [
    { slug: "land-verification", title: "Land Verification", description: "Get your land verified by certified experts with on-ground survey and legal checks.", icon: "ShieldCheck", href: "/services/land-verification", color: "bg-primary/10 text-primary", features: ["On-ground Survey", "Legal Checks", "Certified Experts"] },
    { slug: "government-services", title: "Government Services", description: "Hassle-free mutation, Jamabandi, Khasra, and more government services.", icon: "Landmark", href: "/services/government-services", color: "bg-accent/10 text-accent", features: ["Mutation", "Jamabandi", "Khasra"] },
    { slug: "buy-sell-property", title: "Buy / Sell Property", description: "List or discover verified properties with end-to-end transaction support.", icon: "Home", href: "/services/buy-sell-property", color: "bg-chart-3/10 text-chart-3", features: ["Verified Properties", "End-to-End Support", "Easy Listing"] }
  ]
  for (const srv of servicesData) {
    try {
      await db.service.upsert({
        where: { slug: srv.slug },
        update: {},
        create: srv
      })
    } catch(e) {}
  }

  // Execute advanced seeding (lead assignments, cases, transfers)
  try {
    const { runAdvancedSeed } = await import('../seed-advanced')
    await runAdvancedSeed(db)
  } catch (e) {
    console.warn('Advanced seeding skipped or failed:', e)
  }

  console.log('🎉 Seeding successfully completed without deleting existing data!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
