// Payment Module TypeScript types

export interface Payment {
  id: string;
  transactionId: string;
  paymentType: PaymentType;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentGateway: PaymentGateway;
  status: PaymentStatus;
  description: string;
  referenceId?: string;
  invoiceId?: string;
  listingId?: string;
  propertyTitle?: string;
  createdDate: string;
  completedDate?: string;
  failureReason?: string;
  receiptUrl?: string;
  metadata?: Record<string, any>;
}

export type PaymentType = 'listing' | 'commission' | 'subscription' | 'service' | 'refund' | 'payout';
export type PaymentMethod = 'credit_card' | 'debit_card' | 'net_banking' | 'upi' | 'wallet' | 'bank_transfer';
export type PaymentGateway = 'stripe' | 'razorpay' | 'paypal' | 'billdesk' | 'ccavenue';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  paymentId?: string;
  userId: string;
  userName: string;
  userEmail: string;
  invoiceType: InvoiceType;
  issueDate: string;
  dueDate: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentTerms?: string;
  notes?: string;
  pdfUrl?: string;
  createdDate: string;
  lastSentDate?: string;
}

export type InvoiceType = 'listing' | 'commission' | 'service' | 'subscription';
export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate?: number;
  taxAmount?: number;
}

export interface Commission {
  id: string;
  transactionId: string;
  userId: string;
  userName: string;
  commissionType: CommissionType;
  transactionAmount: number;
  commissionRate: number;
  commissionAmount: number;
  deductions: number;
  netCommission: number;
  status: CommissionStatus;
  earnedDate: string;
  paidDate?: string;
  remarks?: string;
}

export type CommissionType = 'sale' | 'rental' | 'agent_commission' | 'referral' | 'partner';
export type CommissionStatus = 'pending' | 'approved' | 'paid' | 'rejected' | 'disputed';

export interface Subscription {
  id: string;
  userId: string;
  userName: string;
  planId: string;
  planName: string;
  planPrice: number;
  planDuration: 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  endDate: string;
  renewalDate: string;
  status: SubscriptionStatus;
  autoRenew: boolean;
  paymentMethod: PaymentMethod;
  billingCycle: number; // in days
  features: SubscriptionFeature[];
  cancellationReason?: string;
  cancellationDate?: string;
}

export type SubscriptionStatus = 'active' | 'trial' | 'paused' | 'cancelled' | 'expired';

export interface SubscriptionFeature {
  name: string;
  included: boolean;
  limit?: number;
}

export interface Refund {
  id: string;
  paymentId: string;
  refundAmount: number;
  refundReason: RefundReason;
  status: RefundStatus;
  initiatedDate: string;
  completedDate?: string;
  initiatedBy: string;
  remarks?: string;
}

export type RefundReason = 'customer_request' | 'transaction_error' | 'cancelled_service' | 'duplicate_payment' | 'other';
export type RefundStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'rejected';

export interface PaymentPlan {
  id: string;
  name: string;
  description?: string;
  currency: string;
  basePrice: number;
  setupFee?: number;
  billingFrequency: 'monthly' | 'quarterly' | 'yearly';
  features: string[];
  limits: Record<string, number>;
  isPopular: boolean;
  isActive: boolean;
  createdDate: string;
  updatedDate: string;
}

export interface PaymentGatewayConfig {
  id: string;
  gateway: PaymentGateway;
  isActive: boolean;
  apiKey: string;
  secretKey: string;
  webhookUrl?: string;
  supportedMethods: PaymentMethod[];
  commissionRate: number;
  minimumAmount: number;
  maximumAmount: number;
  transactionLimit: number;
  lastSyncDate?: string;
}

export interface TransactionReport {
  id: string;
  reportDate: string;
  period: 'daily' | 'weekly' | 'monthly';
  totalTransactions: number;
  totalAmount: number;
  successRate: number;
  failureRate: number;
  averageTransactionValue: number;
  paymentMethodBreakdown: Record<PaymentMethod, number>;
  gatewayBreakdown: Record<PaymentGateway, number>;
}

export interface PlatformFees {
  id: string;
  feeType: FeeType;
  amount: number;
  percentage?: number;
  minAmount?: number;
  maxAmount?: number;
  applicableToRoles: string[];
  isActive: boolean;
  effectiveFrom: string;
}

export type FeeType = 'listing_fee' | 'transaction_fee' | 'commission_fee' | 'subscription_fee' | 'service_fee';

export interface PayoutRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  requestDate: string;
  status: PayoutStatus;
  paymentMethod: PaymentMethod;
  bankDetails?: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
  };
  upiId?: string;
  processedDate?: string;
  transactionId?: string;
  remarks?: string;
}

export type PayoutStatus = 'pending' | 'approved' | 'processing' | 'completed' | 'failed' | 'rejected';
