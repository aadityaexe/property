import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function getHashedPassword(password: string) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

const IDS = {
  admin1: '65bf1a3456789012345678a1',
  user1: '65bf1a3456789012345678a2',
  user2: '65bf1a3456789012345678b2',
  agent1: '65bf1a3456789012345678a4',
  surveyor1: '65bf1a3456789012345678a6',
  team1: '65bf1a3456789012345678a7',
  govt1: '65bf1a3456789012345678a5',
}

// Realistic Dummy Data Arrays
const PROPERTIES = [
  { title: "3 BHK Premium Apartment in Morabadi", location: "Morabadi, Ranchi, Jharkhand", price: 8500000, beds: 3, baths: 3, area: 1850, type: "sale", img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800", desc: "A beautifully designed 3 BHK apartment located in the prime area of Morabadi, featuring modular kitchen, spacious balconies, and 24/7 security." },
  { title: "2 BHK Flat with City View", location: "Kanke Road, Ranchi, Jharkhand", price: 5500000, beds: 2, baths: 2, area: 1200, type: "sale", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800", desc: "Ready to move 2 BHK flat on Kanke Road with excellent connectivity, vitrified tiles, and designated covered parking." },
  { title: "Fully Furnished Office Space", location: "Main Road, Ranchi, Jharkhand", price: 45000, beds: 0, baths: 2, area: 2500, type: "rent", img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800", desc: "Prime commercial office space for rent. Fully furnished with 15 workstations, a conference room, and central AC." },
  { title: "4 BHK Duplex Villa in Harmu", location: "Harmu Housing Colony, Ranchi, Jharkhand", price: 12500000, beds: 4, baths: 4, area: 3200, type: "sale", img: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=800", desc: "Luxurious 4 BHK duplex villa featuring a private garden, premium fittings, and a peaceful residential neighborhood." },
  { title: "10 Decimal Residential Land", location: "Bariatu, Ranchi, Jharkhand", price: 6000000, beds: 0, baths: 0, area: 4356, type: "sale", img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800", desc: "Corner plot measuring 10 decimals suitable for building a large family home or an apartment complex." },
  { title: "Cozy 1 BHK for Rent", location: "Lalpur, Ranchi, Jharkhand", price: 12000, beds: 1, baths: 1, area: 650, type: "rent", img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800", desc: "Perfect for students or bachelors. A semi-furnished 1 BHK apartment close to colleges and markets in Lalpur." },
  { title: "Independent House with Garden", location: "Doranda, Ranchi, Jharkhand", price: 9500000, beds: 3, baths: 2, area: 2200, type: "sale", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800", desc: "Spacious independent house located in the heart of Doranda. Includes a beautiful front garden and a terrace." },
  { title: "Retail Shop on Ground Floor", location: "Hinoo, Ranchi, Jharkhand", price: 35000, beds: 0, baths: 1, area: 800, type: "rent", img: "https://images.unsplash.com/photo-1555636222-cae831e670b3?auto=format&fit=crop&q=80&w=800", desc: "High footfall retail space available for rent on the main Hinoo road. Ideal for a boutique or a small cafe." },
  { title: "Premium 3 BHK near Airport", location: "Birsa Chowk, Ranchi, Jharkhand", price: 7800000, beds: 3, baths: 3, area: 1650, type: "sale", img: "https://images.unsplash.com/photo-1600566753086-00f18efc2291?auto=format&fit=crop&q=80&w=800", desc: "Newly constructed 3 BHK apartment just 10 minutes from Birsa Munda Airport. Premium society with club house and pool." },
  { title: "Warehouse Facility", location: "Namkum Industrial Area, Ranchi", price: 150000, beds: 0, baths: 2, area: 10000, type: "rent", img: "https://images.unsplash.com/photo-1586528116311-ad8ed7fc51f7?auto=format&fit=crop&q=80&w=800", desc: "Large warehouse space with high ceilings and heavy vehicle access. Perfect for logistics or storage businesses." },
]

const SERVICES = [
  { slug: "property-valuation", title: "Property Valuation", desc: "Get an accurate market value for your residential or commercial property from certified experts.", icon: "BadgeIndianRupee" },
  { slug: "legal-verification", title: "Legal Verification", desc: "Comprehensive background checks and title searches to ensure your property is dispute-free.", icon: "Shield" },
  { slug: "home-loan", title: "Home Loan Assistance", desc: "Partnered with top banks to offer you the best interest rates and quick loan approvals.", icon: "Building" },
  { slug: "interior-design", title: "Interior Design", desc: "Transform your empty house into a beautiful home with our expert interior designers.", icon: "Home" },
  { slug: "property-management", title: "Property Management", desc: "We take care of your rental properties, from finding tenants to regular maintenance.", icon: "Users" },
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

async function main() {
  console.log('🗑️  Clearing existing data from database...')
  const models = [
    'Notification', 'TourBooking', 'CRMActivity', 'ChatMessage', 'SurveyTask',
    'CommissionRecord', 'GovtServiceRequest', 'Inquiry', 'Document', 'CRMDeal',
    'ChatConversation', 'CRMContact', 'Profile', 'Transaction', 'AgentLead', 'Property',
    'User', 'Service', 'GovtService', 'Testimonial', 'BlogPost', 'HowItWorksStep'
  ];
  for (const model of models) {
    try {
      await (db as any)[model.charAt(0).toLowerCase() + model.slice(1)].deleteMany()
    } catch (e) {}
  }

  console.log('✅ Database cleared.')

  console.log('👤 Seeding users and profiles...')
  const passwordHash = await getHashedPassword('Password@123')

  // Create explicit Demo Users to support frontend quick-login
  const demoUsers = [
    { id: IDS.admin1, email: 'admin@rajrealestate.com', firstName: 'Raj', lastName: 'Kumar', role: 'admin' },
    { id: IDS.user1, email: 'user@property.com', firstName: 'Vikash', lastName: 'Singh', role: 'user' },
    { id: IDS.agent1, email: 'agent@property.com', firstName: 'Amit', lastName: 'Sharma', role: 'agent' },
    { id: IDS.surveyor1, email: 'surveyor@property.com', firstName: 'Rahul', lastName: 'Verma', role: 'surveyor' },
    { id: IDS.team1, email: 'team@property.com', firstName: 'Priya', lastName: 'Das', role: 'team' },
    { id: IDS.govt1, email: 'govt@property.com', firstName: 'Sunita', lastName: 'Devi', role: 'government' },
  ]
  for (const du of demoUsers) {
    const user = await db.user.create({
      data: {
        ...du,
        password: passwordHash,
        phone: `+91 9${Math.floor(Math.random() * 900000000) + 100000000}`
      }
    })
    await db.profile.create({
      data: { userId: user.id, city: 'Ranchi', state: 'Jharkhand', country: 'India' }
    })
  }

  // Generate 4 more Users to meet the 10 count requirement
  const extraRoles = ['admin', 'user', 'agent', 'government'];
  const extraNames = ['Neha', 'Arjun', 'Suresh', 'Deepa'];
  const userIds = Array.from({ length: 4 }).map((_, i) => `65bf1a3456789012345678d${i}`)
  
  for (let i = 0; i < 4; i++) {
    const user = await db.user.create({
      data: {
        id: userIds[i],
        email: `${extraNames[i].toLowerCase()}@example.com`,
        password: passwordHash,
        firstName: extraNames[i],
        lastName: `Kumar`,
        role: extraRoles[i],
        phone: `+91 98765432${i.toString().padStart(2, '0')}`,
      }
    })
    await db.profile.create({
      data: {
        userId: user.id,
        bio: `Professional ${extraRoles[i]} based in Ranchi.`,
        city: 'Ranchi',
        state: 'Jharkhand',
        country: 'India',
      }
    })
  }

  // Combine all user IDs for relations: 6 demo + 4 extra
  const allUserIds = [...demoUsers.map(u => u.id), ...userIds]

  console.log('🏠 Seeding properties...')
  const propertyIds = Array.from({ length: 10 }).map((_, i) => `65bf2a3456789012345678c${i}`)
  for (let i = 0; i < 10; i++) {
    const p = PROPERTIES[i];
    await db.property.create({
      data: {
        id: propertyIds[i],
        ownerId: allUserIds[1], // User Vikash owns these for demo
        title: p.title,
        location: p.location,
        price: p.price,
        beds: p.beds,
        baths: p.baths,
        area: p.area,
        listingType: p.type,
        status: i === 0 ? 'pending' : 'active', // First one pending for admin verification demo
        imageUrl: p.img,
        imageUrls: [p.img],
        description: p.desc,
      }
    })
  }

  console.log('💬 Seeding other features (10 items each)...')
  
  for (let i = 0; i < 10; i++) {
    // 1. Service (Only 5 real ones, repeat if needed)
    const srv = SERVICES[i % SERVICES.length];
    await db.service.create({
      data: {
        slug: `${srv.slug}-${i}`,
        title: i < 5 ? srv.title : `${srv.title} Plus`,
        description: srv.desc,
        icon: srv.icon,
        features: ['Professional Consultation', 'Quick Processing', '100% Transparent'],
        href: `/services/${srv.slug}-${i}`,
        color: 'bg-primary/10 text-primary',
      }
    })

    // 2. GovtService (Only 5 real ones)
    const govtSrv = GOVT_SERVICES[i % GOVT_SERVICES.length];
    await db.govtService.create({
      data: {
        slug: `govt-service-${i}`,
        name: i < 5 ? govtSrv.name : `${govtSrv.name} (Tatkal)`,
        description: govtSrv.desc,
        fee: i < 5 ? govtSrv.fee : govtSrv.fee * 2,
        estimatedDays: i < 5 ? govtSrv.days : Math.ceil(govtSrv.days / 2),
        category: govtSrv.category,
      }
    })

    // 3. Testimonial (Only 5 real ones)
    const testm = TESTIMONIALS[i % TESTIMONIALS.length];
    await db.testimonial.create({
      data: {
        name: testm.name,
        location: testm.location,
        text: testm.text,
        rating: testm.rating,
        isApproved: true,
      }
    })

    // 4. BlogPost (Only 5 real ones)
    const blog = BLOGS[i % BLOGS.length];
    await db.blogPost.create({
      data: {
        slug: `${blog.slug}-${i}`,
        title: blog.title,
        excerpt: blog.excerpt,
        content: `Detailed content for ${blog.title}...`,
        category: blog.category,
        authorId: IDS.admin1,
        date: new Date(Date.now() - i * 86400000 * 5), // spread over last 50 days
      }
    })

    // 5. HowItWorksStep
    const steps = ["Search Properties", "Contact Agent", "Site Visit", "Legal Check", "Sign Agreement", "Pay Token", "Get Loan", "Registry", "Mutation", "Move In"];
    await db.howItWorksStep.create({
      data: {
        stepNumber: i + 1,
        title: steps[i],
        description: `This is step ${i+1} of our seamless property buying journey.`,
      }
    })

    // 6. Inquiry
    await db.inquiry.create({
      data: {
        propertyId: propertyIds[i],
        userId: allUserIds[2], // Agent Amit inquiring for a client
        status: i % 3 === 0 ? 'resolved' : 'new',
        priority: i % 2 === 0 ? 'high' : 'medium',
        notes: `Client is interested in visiting this property on the weekend.`,
      }
    })

    // 7. Notification
    const notifs = ["New inquiry received", "Property approved", "Document verified", "Payout successful"];
    await db.notification.create({
      data: {
        userId: allUserIds[1],
        title: notifs[i % notifs.length],
        message: `This is a notification regarding your recent activity on the portal.`,
        read: i % 2 === 0,
      }
    })

    // 8. SurveyTask
    await db.surveyTask.create({
      data: {
        surveyorId: IDS.surveyor1,
        propertyId: propertyIds[i],
        title: `Verify ${PROPERTIES[i].title}`,
        taskType: 'Verification',
        status: i === 0 ? 'assigned' : (i === 1 ? 'in_progress' : 'completed'),
        compensation: 1500,
      }
    })

    // 9. CRMContact
    const contact = await db.cRMContact.create({
      data: {
        userId: IDS.team1,
        name: `Ravi ${i} Customer`,
        email: `ravi${i}@example.com`,
        phone: `+91 998877665${i}`,
        type: i % 2 === 0 ? 'lead' : 'client',
        status: 'active',
      }
    })

    // 10. CRMDeal
    await db.cRMDeal.create({
      data: {
        userId: IDS.team1,
        contactId: contact.id,
        propertyId: propertyIds[i],
        title: `Deal for ${PROPERTIES[i].title}`,
        stage: i % 3 === 0 ? 'closed_won' : 'negotiation',
        value: PROPERTIES[i].price,
      }
    })

    // 11. CRMActivity
    await db.cRMActivity.create({
      data: {
        userId: IDS.team1,
        contactId: contact.id,
        type: i % 2 === 0 ? 'call' : 'meeting',
        title: `Follow up call with ${contact.name}`,
        status: i % 2 === 0 ? 'completed' : 'pending',
      }
    })

    // 12. CommissionRecord
    await db.commissionRecord.create({
      data: {
        agentId: IDS.agent1,
        propertyId: propertyIds[i],
        amount: Math.floor(PROPERTIES[i].price * 0.02), // 2% commission
        rate: 2.0,
        status: i % 3 === 0 ? 'paid' : 'pending',
      }
    })

    // 13. Document
    await db.document.create({
      data: {
        title: `Aadhar Card / KYC - ${i+1}`,
        url: 'https://example.com/aadhar.pdf',
        type: 'id_proof',
        userId: allUserIds[1],
        propertyId: propertyIds[i],
        status: i % 2 === 0 ? 'verified' : 'pending',
      }
    })

    // 14. GovtServiceRequest
    await db.govtServiceRequest.create({
      data: {
        userId: allUserIds[1],
        propertyId: propertyIds[i],
        serviceType: `govt-service-${i % 5}`,
        status: i % 3 === 0 ? 'completed' : 'processing',
        fee: GOVT_SERVICES[i % 5].fee,
      }
    })

    // 15. TourBooking
    await db.tourBooking.create({
      data: {
        propertyId: propertyIds[i],
        userId: allUserIds[1],
        date: new Date(Date.now() + i * 86400000 * 2).toISOString(),
        time: "10:30 AM",
        status: i % 4 === 0 ? 'completed' : 'pending',
      }
    })

    // 16. ChatConversation & 17. ChatMessage
    const convo = await db.chatConversation.create({
      data: {
        type: 'direct',
        participants: `${allUserIds[1]},${IDS.agent1}`,
      }
    })
    await db.chatMessage.create({
      data: {
        conversationId: convo.id,
        senderId: allUserIds[1],
        content: `Hi Amit, I wanted to know more about the property at ${PROPERTIES[i].location}.`,
      }
    })

    // 18. Transaction
    await db.transaction.create({
      data: {
        userId: allUserIds[1],
        amount: i % 2 === 0 ? 5000 : PROPERTIES[i].price * 0.1, // Token or DP
        type: 'purchase',
        method: i % 2 === 0 ? 'UPI' : 'Bank Transfer',
        status: 'completed',
      }
    })

    // 19. AgentLead
    await db.agentLead.create({
      data: {
        agentId: IDS.agent1,
        name: `Walk-in Lead ${i+1}`,
        interest: i % 2 === 0 ? 'Buying' : 'Renting',
        budget: i % 2 === 0 ? '50L - 1Cr' : '10K - 20K',
        status: i % 3 === 0 ? 'Contacted' : 'New',
      }
    })

    // 20. UserActivityLog
    await db.userActivityLog.create({
      data: {
        userId: allUserIds[1],
        propertyId: propertyIds[i],
        action: 'viewed_property',
      }
    })
  }

  console.log('🎉 Seeding successfully completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
