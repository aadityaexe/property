// Agent-related TypeScript types

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  brokerageId: string;
  brokerageName: string;
  licenseNumber: string;
  licenseExpiry: string;
  profileImage?: string;
  rating: number;
  totalListings: number;
  activeListings: number;
  soldListings: number;
  totalCommission: number;
  commissionRate: number;
  joinDate: string;
  status: 'active' | 'inactive' | 'suspended';
  totalClients: number;
  averageClosureTime: number; // in days
  specializations: string[];
  bio?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
  };
}

export interface AgentDashboardStats {
  totalRevenue: number;
  monthlyRevenue: number;
  commissionEarned: number;
  pendingCommission: number;
  conversions: number;
  conversionRate: number;
  activeListings: number;
  pendingListings: number;
  clientsSatisfactionScore: number;
  totalLeads?: number;
  dealsInProgress?: number;
  dealsClosed?: number;
}

export interface Listing {
  id: string;
  agentId: string;
  title: string;
  location: string;
  price: number;
  status: 'active' | 'sold' | 'pending' | 'draft';
  beds: number;
  baths: number;
  area: number;
  imageUrl?: string;
  createdDate: string;
  soldDate?: string;
  commission: number;
  listingType: 'residential' | 'commercial' | 'land';
  daysOnMarket: number;
  inquiries: number;
}

export interface Inquiry {
  id: string;
  agentId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  listingId: string;
  listingTitle: string;
  inquiryDate: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal_sent' | 'closed';
  notes?: string;
  nextFollowUp?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface CommissionRecord {
  id: string;
  agentId: string;
  listingId: string;
  listingTitle: string;
  amount: number;
  commissionRate: number;
  status: 'pending' | 'approved' | 'paid';
  soldDate: string;
  paymentDate?: string;
  remarks?: string;
}

export interface PerformanceMetrics {
  month: string;
  listings: number;
  sales: number;
  revenue: number;
  commission: number;
  inquiries: number;
}

export interface AgentUpdateRequest {
  name?: string;
  phone?: string;
  bio?: string;
  specializations?: string[];
  address?: Agent['address'];
  bankDetails?: Agent['bankDetails'];
}

export interface ListingCreateRequest {
  title: string;
  location: string;
  price: number;
  beds: number;
  baths: number;
  area: number;
  listingType: 'residential' | 'commercial' | 'land';
  description?: string;
  features?: string[];
  images?: File[];
}

export interface InquiryResponse {
  inquiryId: string;
  status: 'contacted' | 'qualified' | 'proposal_sent' | 'closed';
  notes?: string;
  nextFollowUp?: string;
}

export interface ListingsResponse {
  data: Listing[];
  total: number;
  page: number;
  pageSize: number;
}

export interface InquiriesResponse {
  data: Inquiry[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CommissionsResponse {
  data: CommissionRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalAmount: number;
}
