// Verification-related TypeScript types

export interface VerificationRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: 'seller' | 'buyer' | 'agent';
  verificationStatus: VerificationStatus;
  kycStatus: KYCStatus;
  documentStatus: DocumentStatus;
  backgroundCheckStatus: BackgroundCheckStatus;
  createdDate: string;
  submittedDate?: string;
  completedDate?: string;
  verificationScore: number;
}

export type VerificationStatus = 'pending' | 'in-progress' | 'approved' | 'rejected' | 'expired';
export type KYCStatus = 'not-started' | 'pending' | 'verified' | 'rejected';
export type DocumentStatus = 'not-submitted' | 'pending-review' | 'verified' | 'rejected';
export type BackgroundCheckStatus = 'not-started' | 'in-progress' | 'clear' | 'flags-found';

export interface KYCData {
  id: string;
  verificationRequestId: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  aadhaarNumber?: string;
  panNumber?: string;
  passportNumber?: string;
  drivingLicenseNumber?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  status: KYCStatus;
  verifiedDate?: string;
  rejectionReason?: string;
}

export interface Document {
  id: string;
  verificationRequestId: string;
  documentType: DocumentType;
  documentName: string;
  fileUrl: string;
  uploadDate: string;
  status: 'pending-review' | 'verified' | 'rejected';
  rejectionReason?: string;
  verifiedDate?: string;
  expiryDate?: string;
}

export type DocumentType = 
  | 'aadhaar'
  | 'pan'
  | 'passport'
  | 'driving_license'
  | 'voter_id'
  | 'property_document'
  | 'bank_statement'
  | 'utility_bill'
  | 'employment_letter'
  | 'income_proof';

export interface BackgroundCheck {
  id: string;
  verificationRequestId: string;
  checkType: BackgroundCheckType;
  status: BackgroundCheckStatus;
  resultSummary: string;
  flagsFound: boolean;
  flags?: string[];
  checkDate: string;
  expiryDate: string;
  reportUrl?: string;
}

export type BackgroundCheckType = 
  | 'criminal_history'
  | 'financial_fraud'
  | 'property_disputes'
  | 'credit_check'
  | 'professional_verification';

export interface VerificationBadge {
  id: string;
  type: BadgeType;
  name: string;
  icon: string;
  color: string;
  earnedDate: string;
}

export type BadgeType = 
  | 'identity-verified'
  | 'kyc-complete'
  | 'documents-verified'
  | 'background-clear'
  | 'trusted-seller'
  | 'trusted-buyer'
  | 'certified-agent';

export interface VerificationStats {
  totalRequests: number;
  approvedRequests: number;
  pendingRequests: number;
  rejectedRequests: number;
  averageVerificationTime: number; // in days
  approvalRate: number; // percentage
}

export interface VerificationUpdateRequest {
  kycData?: KYCData;
  documents?: Document[];
  backgroundCheck?: BackgroundCheck;
}

export interface VerificationResponse {
  request: VerificationRequest;
  kyc: KYCData;
  documents: Document[];
  backgroundCheck: BackgroundCheck[];
  badges: VerificationBadge[];
}

export interface DocumentUploadResponse {
  documentId: string;
  fileUrl: string;
  uploadDate: string;
}

export interface VerificationTimelineEvent {
  id: string;
  verificationRequestId: string;
  eventType: 'submitted' | 'reviewed' | 'verified' | 'rejected' | 'approved' | 'expired';
  eventDescription: string;
  eventDate: string;
  reviewedBy?: string;
}
