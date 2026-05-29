// Admin & Team Management TypeScript types

export interface AdminProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: AdminRole;
  department: string;
  profileImage?: string;
  joinedDate: string;
  status: 'active' | 'inactive' | 'suspended';
  permissions: Permission[];
  lastLogin?: string;
}

export type AdminRole = 'super_admin' | 'admin' | 'manager' | 'moderator' | 'support';

export interface Permission {
  id: string;
  name: string;
  category: 'users' | 'listings' | 'verifications' | 'payments' | 'reports' | 'settings' | 'support';
  description: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: TeamRole;
  department: string;
  profileImage?: string;
  joinedDate: string;
  status: 'active' | 'inactive' | 'on_leave';
  manager?: string;
  tasksAssigned: number;
  tasksCompleted: number;
  performanceScore: number;
  lastActivity?: string;
}

export type TeamRole = 'team_lead' | 'verification_officer' | 'customer_support' | 'content_manager' | 'analyst';

export interface DashboardMetrics {
  totalUsers: number;
  totalListings: number;
  totalTransactions: number;
  totalRevenue: number;
  monthlyRevenue: number;
  activeListings: number;
  pendingVerifications: number;
  completedTransactions: number;
  userGrowthRate: number;
  listingGrowthRate: number;
}

export interface UserManagement {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: 'seller' | 'buyer' | 'agent' | 'surveyor';
  joinedDate: string;
  status: 'active' | 'suspended' | 'banned' | 'inactive';
  lastLogin?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  totalListings: number;
  totalTransactions: number;
  riskScore: number;
  flags: string[];
  actions: UserAction[];
}

export interface UserAction {
  type: 'warning' | 'suspension' | 'ban' | 'review';
  reason: string;
  date: string;
  actionTakenBy: string;
  duration?: number; // in days
}

export interface ListingModeration {
  id: string;
  listingId: string;
  propertyTitle: string;
  ownerId: string;
  ownerName: string;
  listedDate: string;
  status: 'approved' | 'rejected' | 'pending' | 'flagged';
  reason?: string;
  images: number;
  documentCount: number;
  price: number;
  location: string;
  reportCount: number;
  reviewedBy?: string;
  reviewDate?: string;
  notes?: string;
}

export interface TransactionRecord {
  id: string;
  transactionId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  propertyTitle: string;
  amount: number;
  transactionDate: string;
  status: 'completed' | 'pending' | 'failed' | 'disputed';
  paymentMethod: string;
  commission: number;
  platformFee: number;
  disputes?: DisputeRecord[];
}

export interface DisputeRecord {
  id: string;
  transactionId: string;
  raisedBy: string;
  raisedDate: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  resolvedBy?: string;
  resolvedDate?: string;
}

export interface ReportData {
  id: string;
  reportType: ReportType;
  generatedDate: string;
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  data: Record<string, any>;
  fileUrl?: string;
  generatedBy: string;
}

export type ReportType = 'user_activity' | 'listing_performance' | 'revenue' | 'verification' | 'support_tickets' | 'fraud_detection' | 'compliance';

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: 'technical' | 'billing' | 'verification' | 'listing' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  createdDate: string;
  updatedDate: string;
  assignedTo?: string;
  resolution?: string;
  messages: TicketMessage[];
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderType: 'user' | 'admin';
  senderName: string;
  message: string;
  attachments: string[];
  sentDate: string;
  isResolved: boolean;
}

export interface ContentModeration {
  id: string;
  contentType: 'listing_description' | 'review' | 'comment' | 'image' | 'document';
  contentId: string;
  userId: string;
  userName: string;
  content: string;
  submittedDate: string;
  status: 'approved' | 'rejected' | 'pending' | 'flagged';
  reason?: string;
  reviewedBy?: string;
  reviewDate?: string;
  violationCount: number;
  actions: string[];
}

export interface SystemActivity {
  id: string;
  activityType: ActivityType;
  userId: string;
  userName: string;
  description: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failure';
  details?: Record<string, any>;
}

export type ActivityType = 'login' | 'logout' | 'create_listing' | 'update_listing' | 'delete_listing' | 'payment' | 'verification' | 'file_upload' | 'report_generation' | 'user_action';

export interface AuditLog {
  id: string;
  actionType: string;
  performedBy: string;
  targetUser?: string;
  targetResource: string;
  changes: Record<string, { before: any; after: any }>;
  timestamp: string;
  ipAddress: string;
  status: 'success' | 'failure';
  remarks?: string;
}

export interface SystemSettings {
  id: string;
  settingKey: string;
  settingValue: any;
  category: string;
  description: string;
  modifiedBy: string;
  modifiedDate: string;
  isGlobal: boolean;
}

export interface AdminStats {
  totalAdmins: number;
  totalTeamMembers: number;
  activeAdmins: number;
  inactiveAdmins: number;
  departmentBreakdown: Record<string, number>;
  averagePerformanceScore: number;
}
