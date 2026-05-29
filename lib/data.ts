// ─── Dummy Data for Raj Real Estate Solutions ───

export const properties = [
  {
    id: "1",
    title: "Premium 3BHK Villa in Ranchi",
    location: "Ranchi, Jharkhand",
    price: 8500000,
    type: "Villa",
    area: "2200 sq ft",
    bedrooms: 3,
    bathrooms: 3,
    image: "/img1.jpeg",
    verified: true,
    status: "Available",
    description: "Spacious 3BHK villa with modern amenities, garden, and parking. Located in a premium residential area with excellent connectivity.",
    seller: "Ravi Kumar",
    listedDate: "2026-01-15",
  },
  {
    id: "2",
    title: "Agricultural Land in Bokaro",
    location: "Bokaro, Jharkhand",
    price: 3200000,
    type: "Land",
    area: "5 Acres",
    bedrooms: 0,
    bathrooms: 0,
    image: "/img2.jpeg",
    verified: true,
    status: "Available",
    description: "Fertile agricultural land with water source. Ideal for farming or future development. All documents verified.",
    seller: "Amit Singh",
    listedDate: "2026-01-20",
  },
  {
    id: "3",
    title: "2BHK Apartment in Jamshedpur",
    location: "Jamshedpur, Jharkhand",
    price: 4500000,
    type: "Apartment",
    area: "1100 sq ft",
    bedrooms: 2,
    bathrooms: 2,
    image: "/img3.jpeg",
    verified: false,
    status: "Under Verification",
    description: "Modern apartment with all amenities in the heart of Jamshedpur. Gated community with 24/7 security.",
    seller: "Priya Verma",
    listedDate: "2026-02-01",
  },
  {
    id: "4",
    title: "Commercial Plot in Dhanbad",
    location: "Dhanbad, Jharkhand",
    price: 12000000,
    type: "Commercial",
    area: "3000 sq ft",
    bedrooms: 0,
    bathrooms: 0,
    image: "/img4.jpeg",
    verified: true,
    status: "Available",
    description: "Prime commercial plot on main road with heavy footfall. Ideal for showroom or office complex.",
    seller: "Suresh Patel",
    listedDate: "2026-02-05",
  },
  {
    id: "5",
    title: "4BHK Duplex in Ranchi",
    location: "Ranchi, Jharkhand",
    price: 15000000,
    type: "Duplex",
    area: "3500 sq ft",
    bedrooms: 4,
    bathrooms: 4,
    image: "/img5.jpeg",
    verified: true,
    status: "Available",
    description: "Luxurious duplex with modular kitchen, home theatre, and private terrace garden. Premium location.",
    seller: "Neha Gupta",
    listedDate: "2026-02-10",
  },
  {
    id: "6",
    title: "Residential Plot in Hazaribagh",
    location: "Hazaribagh, Jharkhand",
    price: 2000000,
    type: "Land",
    area: "2400 sq ft",
    bedrooms: 0,
    bathrooms: 0,
    image: "/img1.jpeg",
    verified: false,
    status: "Pending",
    description: "Well-located residential plot with road access. Ready for construction with all approvals.",
    seller: "Rajesh Kumar",
    listedDate: "2026-02-12",
  },
]

export const services = [
  {
    id: "land-verification",
    title: "Land Verification",
    description: "Get your land verified by our certified experts. On-ground verification with legal document check.",
    icon: "ShieldCheck",
    features: ["Document Verification", "On-Ground Survey", "Legal Check", "Risk Assessment", "Raj Verified Certificate"],
  },
  {
    id: "government-services",
    title: "Government Services",
    description: "Hassle-free government services including mutation, Jamabandi, registry support and more.",
    icon: "Landmark",
    features: ["Mutation", "Jamabandi", "Khasra", "Dakhil Kharij", "Land Tax Receipt", "Registry Support"],
  },
  {
    id: "buy-sell-property",
    title: "Buy / Sell Property",
    description: "List your property or find your dream home. End-to-end support from listing to registration.",
    icon: "Home",
    features: ["Property Listing", "Buyer Matching", "Negotiation Support", "Legal Documentation", "Registration Assistance"],
  },
]

export const testimonials = [
  {
    id: "1",
    name: "Rajesh Sharma",
    location: "Ranchi",
    text: "Raj Real Estate made my land verification process smooth and transparent. Got my Raj Verified certificate within a week!",
    rating: 5,
  },
  {
    id: "2",
    name: "Priya Sinha",
    location: "Jamshedpur",
    text: "I sold my property through their platform. The entire process was hassle-free and they found a genuine buyer quickly.",
    rating: 5,
  },
  {
    id: "3",
    name: "Amit Patel",
    location: "Bokaro",
    text: "Their government services team helped me with mutation and Jamabandi. Saved me weeks of running around offices.",
    rating: 4,
  },
]

export const howItWorks = [
  { step: 1, title: "Submit Request", description: "Tell us what you need - verification, property listing, or government service." },
  { step: 2, title: "Document Upload", description: "Upload required documents securely through our platform." },
  { step: 3, title: "Expert Review", description: "Our verified experts review documents and conduct on-ground verification." },
  { step: 4, title: "Get Results", description: "Receive your verified report, certificate, or completed service." },
]

export const blogPosts = [
  { id: "1", title: "Understanding Land Mutation in Jharkhand", excerpt: "A comprehensive guide to the land mutation process, required documents, and timelines.", date: "2026-02-15", category: "Legal", author: "Raj Legal Team" },
  { id: "2", title: "5 Things to Check Before Buying Land", excerpt: "Essential due diligence steps every buyer must follow before purchasing land in India.", date: "2026-02-10", category: "Buying Guide", author: "Raj Verification Team" },
  { id: "3", title: "Government Services Made Easy", excerpt: "How digital platforms are simplifying access to revenue department services.", date: "2026-02-05", category: "Services", author: "Raj Operations" },
]

export const govtServices = [
  { id: "mutation", title: "Mutation", description: "Transfer of land ownership records in government revenue department.", fee: 2999, timeline: "15-30 days" },
  { id: "jamabandi", title: "Jamabandi", description: "Record of rights showing ownership details and land classification.", fee: 1499, timeline: "7-15 days" },
  { id: "khasra", title: "Khasra", description: "Plot-wise details of land including area, owner, and cultivation info.", fee: 999, timeline: "5-10 days" },
  { id: "dakhil-kharij", title: "Dakhil Kharij", description: "Process to transfer land records from one owner to another.", fee: 3499, timeline: "20-45 days" },
  { id: "land-tax", title: "Land Tax Receipt", description: "Obtain current land tax receipts from revenue office.", fee: 799, timeline: "3-7 days" },
  { id: "registry", title: "Registry Support", description: "Complete support for property registration process.", fee: 4999, timeline: "15-30 days" },
]

// Seller Dashboard Data
export const sellerProperties = [
  { id: "1", title: "Premium 3BHK Villa in Ranchi", status: "Verified", views: 245, inquiries: 12, price: 8500000, listedDate: "2026-01-15" },
  { id: "2", title: "Agricultural Land in Bokaro", status: "Pending", views: 89, inquiries: 3, price: 3200000, listedDate: "2026-01-20" },
  { id: "3", title: "Commercial Plot in Dhanbad", status: "In Process", views: 156, inquiries: 8, price: 12000000, listedDate: "2026-02-05" },
]

export const buyerRequests = [
  { id: "1", buyerName: "Vikash Kumar", property: "Premium 3BHK Villa in Ranchi", date: "2026-02-18", status: "New", phone: "+91 98765xxxxx" },
  { id: "2", buyerName: "Meena Devi", property: "Agricultural Land in Bokaro", date: "2026-02-17", status: "Contacted", phone: "+91 87654xxxxx" },
  { id: "3", buyerName: "Sunil Thakur", property: "Commercial Plot in Dhanbad", date: "2026-02-16", status: "Visit Scheduled", phone: "+91 76543xxxxx" },
]

export const paymentHistory = [
  { id: "TXN001", date: "2026-02-15", amount: 2999, type: "Verification Fee", status: "Paid", method: "UPI" },
  { id: "TXN002", date: "2026-02-10", amount: 1499, type: "Listing Fee", status: "Paid", method: "Card" },
  { id: "TXN003", date: "2026-02-05", amount: 4999, type: "Premium Listing", status: "Refunded", method: "Net Banking" },
]

// Buyer Dashboard Data
export const savedProperties = properties.slice(0, 4)

export const visitHistory = [
  { id: "1", property: "Premium 3BHK Villa in Ranchi", date: "2026-02-14", status: "Completed", agent: "Rahul Verma" },
  { id: "2", property: "4BHK Duplex in Ranchi", date: "2026-02-18", status: "Upcoming", agent: "Sanjay Mishra" },
  { id: "3", property: "2BHK Apartment in Jamshedpur", date: "2026-02-20", status: "Pending", agent: "Priya Das" },
]

export const dealTracking = [
  { id: "D001", property: "Premium 3BHK Villa in Ranchi", stage: "Token Paid", amount: 500000, date: "2026-02-15", nextStep: "Legal Verification" },
  { id: "D002", property: "Agricultural Land in Bokaro", stage: "Negotiation", amount: 0, date: "2026-02-18", nextStep: "Price Finalization" },
]

// Agent Data
export const agentLeads = [
  { id: "L001", name: "Vikash Kumar", interest: "3BHK Villa", budget: "80-90 Lac", status: "Hot", assignedDate: "2026-02-15" },
  { id: "L002", name: "Meena Devi", interest: "Agricultural Land", budget: "30-40 Lac", status: "Warm", assignedDate: "2026-02-14" },
  { id: "L003", name: "Sunil Thakur", interest: "Commercial Plot", budget: "1-1.5 Cr", status: "Cold", assignedDate: "2026-02-12" },
  { id: "L004", name: "Anita Singh", interest: "2BHK Apartment", budget: "40-50 Lac", status: "Hot", assignedDate: "2026-02-16" },
]

export const agentCommissions = [
  { id: "C001", property: "Premium 3BHK Villa", amount: 85000, status: "Paid", date: "2026-02-10" },
  { id: "C002", property: "Agricultural Land", amount: 32000, status: "Pending", date: "2026-02-15" },
  { id: "C003", property: "2BHK Apartment", amount: 45000, status: "Processing", date: "2026-02-18" },
]

// Surveyor Data
export const surveyorTasks = [
  { id: "S001", property: "Agricultural Land in Bokaro", type: "Land Verification", deadline: "2026-02-20", status: "In Progress", location: "Bokaro, Jharkhand" },
  { id: "S002", property: "Residential Plot in Hazaribagh", type: "Site Survey", deadline: "2026-02-22", status: "Assigned", location: "Hazaribagh, Jharkhand" },
  { id: "S003", property: "Commercial Plot in Dhanbad", type: "Land Verification", deadline: "2026-02-18", status: "Completed", location: "Dhanbad, Jharkhand" },
]

// CRM Data
export const crmCases = {
  new: [
    { id: "CRM001", title: "Villa Verification - Ranchi", client: "Rajesh Sharma", priority: "High", dueDate: "2026-02-20" },
    { id: "CRM002", title: "Land Purchase - Bokaro", client: "Priya Sinha", priority: "Medium", dueDate: "2026-02-22" },
  ],
  verification: [
    { id: "CRM003", title: "Plot Survey - Dhanbad", client: "Amit Patel", priority: "High", dueDate: "2026-02-19" },
  ],
  govt: [
    { id: "CRM004", title: "Mutation Filing - Hazaribagh", client: "Suresh Kumar", priority: "Low", dueDate: "2026-02-25" },
  ],
  legal: [
    { id: "CRM005", title: "Registry Process - Ranchi", client: "Neha Gupta", priority: "High", dueDate: "2026-02-21" },
  ],
  closed: [
    { id: "CRM006", title: "Land Verification - Jamshedpur", client: "Vikash Singh", priority: "Medium", dueDate: "2026-02-10" },
  ],
}

// Admin Stats
export const adminStats = {
  totalUsers: 12450,
  totalProperties: 3280,
  totalRevenue: 28500000,
  pendingCases: 156,
  monthlyGrowth: 12.5,
  verifiedProperties: 2100,
  activeAgents: 85,
  teamMembers: 32,
}

export const adminUsers = [
  { id: "U001", name: "Rajesh Sharma", email: "rajesh@example.com", role: "Buyer", status: "Active", joined: "2026-01-10" },
  { id: "U002", name: "Priya Verma", email: "priya@example.com", role: "Seller", status: "Active", joined: "2026-01-15" },
  { id: "U003", name: "Amit Singh", email: "amit@example.com", role: "Agent", status: "Active", joined: "2026-01-05" },
  { id: "U004", name: "Suresh Patel", email: "suresh@example.com", role: "Buyer", status: "Blocked", joined: "2025-12-20" },
  { id: "U005", name: "Neha Gupta", email: "neha@example.com", role: "Seller", status: "Active", joined: "2026-02-01" },
]

export const teamCases = [
  { id: "TC001", title: "Land Verification - Ranchi Plot #45", team: "Verification", assignee: "Rahul V.", status: "In Progress", notes: "Documents verified, site visit pending" },
  { id: "TC002", title: "Telesales Follow-up - Lead #L002", team: "Telesales", assignee: "Sanjay M.", status: "Pending", notes: "Initial contact done, follow-up needed" },
  { id: "TC003", title: "Legal Review - Registry #R012", team: "Legal", assignee: "Priya D.", status: "Approved", notes: "All documents clear" },
  { id: "TC004", title: "Mutation Filing - Case #M008", team: "Government", assignee: "Amit K.", status: "In Progress", notes: "Filed, waiting for response" },
]

// Documents
export const documents = [
  { id: "DOC001", name: "Sale Deed - Villa Ranchi", type: "PDF", size: "2.4 MB", uploadDate: "2026-02-15", access: "Owner, Legal", downloads: 3 },
  { id: "DOC002", name: "Land Survey Report - Bokaro", type: "PDF", size: "5.1 MB", uploadDate: "2026-02-12", access: "Owner, Surveyor", downloads: 2 },
  { id: "DOC003", name: "Mutation Certificate", type: "PDF", size: "1.2 MB", uploadDate: "2026-02-10", access: "Owner", downloads: 5 },
  { id: "DOC004", name: "Property Tax Receipt 2025-26", type: "PDF", size: "0.8 MB", uploadDate: "2026-02-08", access: "Owner, Legal", downloads: 1 },
]

export const notifications = [
  { id: "N001", title: "Verification Complete", message: "Your land verification for Plot #45 is complete.", time: "2 hours ago", read: false },
  { id: "N002", title: "New Buyer Request", message: "Vikash Kumar is interested in your 3BHK Villa.", time: "5 hours ago", read: false },
  { id: "N003", title: "Payment Received", message: "Payment of Rs 2,999 received for verification service.", time: "1 day ago", read: true },
  { id: "N004", title: "Document Updated", message: "Sale deed has been updated by legal team.", time: "2 days ago", read: true },
]

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount)
}
