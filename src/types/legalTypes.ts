// Legal Module TypeScript types

export interface LegalAgreement {
  id: string;
  agreementId: string;
  title: string;
  description?: string;
  type: AgreementType;
  category: AgreementCategory;
  status: AgreementStatus;
  version: number;
  effectiveDate: string;
  expiryDate?: string;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  parties: LegalParty[];
  sections: AgreementSection[];
  terms: AgreementTerm[];
  documents: string[];
  signatures: LegalSignature[];
  amendments?: Amendment[];
  tags: string[];
  jurisdiction: string;
  governingLaw: string;
}

export type AgreementType = 
  | 'sale_agreement'
  | 'rental_agreement'
  | 'lease_agreement'
  | 'partnership_agreement'
  | 'nda'
  | 'service_agreement'
  | 'commission_agreement'
  | 'terms_of_service'
  | 'privacy_policy'
  | 'other';

export type AgreementCategory = 'property' | 'employment' | 'service' | 'legal' | 'policy';
export type AgreementStatus = 'draft' | 'review' | 'pending_signature' | 'executed' | 'terminated' | 'archived';

export interface LegalParty {
  id: string;
  partyType: 'individual' | 'organization';
  name: string;
  email: string;
  phone?: string;
  address?: string;
  identificationNumber?: string;
  signatureRequired: boolean;
  signatureDate?: string;
  signatureValid: boolean;
}

export interface AgreementSection {
  id: string;
  sectionNumber: string;
  title: string;
  content: string;
  subSections?: AgreementSection[];
  order: number;
}

export interface AgreementTerm {
  id: string;
  termKey: string;
  termValue: any;
  dataType: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'duration';
  isRequired: boolean;
  description?: string;
}

export interface LegalSignature {
  id: string;
  agreementId: string;
  partyId: string;
  partyName: string;
  signedDate: string;
  signatureData: {
    timestamp: string;
    ipAddress: string;
    userAgent: string;
    location?: string;
  };
  signatureType: 'digital' | 'electronic' | 'wet_ink';
  certificateUrl?: string;
}

export interface Amendment {
  id: string;
  agreementId: string;
  amendmentNumber: number;
  title: string;
  description: string;
  effectiveDate: string;
  changes: AmendmentChange[];
  createdBy: string;
  createdDate: string;
  status: 'draft' | 'executed' | 'void';
}

export interface AmendmentChange {
  sectionId: string;
  sectionTitle: string;
  originalContent: string;
  newContent: string;
  changeType: 'added' | 'modified' | 'removed';
}

export interface LegalTemplate {
  id: string;
  name: string;
  description?: string;
  templateType: AgreementType;
  category: AgreementCategory;
  content: string;
  sections: TemplateSection[];
  variables: TemplateVariable[];
  isPublic: boolean;
  isPremium: boolean;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  downloads: number;
  rating: number;
  jurisdiction: string;
}

export interface TemplateSection {
  id: string;
  title: string;
  content: string;
  isOptional: boolean;
  order: number;
}

export interface TemplateVariable {
  key: string;
  label: string;
  dataType: 'text' | 'email' | 'phone' | 'date' | 'number' | 'currency' | 'address' | 'percentage';
  isRequired: boolean;
  defaultValue?: string;
  description?: string;
  helpText?: string;
}

export interface Disclaimer {
  id: string;
  content: string;
  type: DisclaimerType;
  status: 'active' | 'inactive';
  effectiveDate: string;
  expiryDate?: string;
  createdDate: string;
  updatedDate: string;
  acceptances: DisclaimerAcceptance[];
}

export type DisclaimerType = 'liability' | 'warranty' | 'limitation' | 'indemnification' | 'other';

export interface DisclaimerAcceptance {
  userId: string;
  userName: string;
  acceptanceDate: string;
  ipAddress: string;
  userAgent: string;
}

export interface ComplianceChecklist {
  id: string;
  name: string;
  description?: string;
  type: ComplianceType;
  items: ComplianceItem[];
  createdDate: string;
  updatedDate: string;
  status: 'active' | 'inactive';
}

export type ComplianceType = 'property_sale' | 'rental' | 'lease' | 'partnership' | 'employment' | 'general';

export interface ComplianceItem {
  id: string;
  title: string;
  description?: string;
  isRequired: boolean;
  status: ComplianceStatus;
  checkedDate?: string;
  checkedBy?: string;
  notes?: string;
}

export type ComplianceStatus = 'pending' | 'completed' | 'not_applicable' | 'failed';

export interface LegalDocument {
  id: string;
  agreementId: string;
  documentType: LegalDocumentType;
  title: string;
  fileUrl: string;
  fileSize: number;
  uploadDate: string;
  uploadedBy: string;
  version: number;
  isFinal: boolean;
  signatures: string[];
  comments: LegalDocumentComment[];
}

export type LegalDocumentType = 'agreement' | 'amendment' | 'schedule' | 'exhibit' | 'certificate' | 'other';

export interface LegalDocumentComment {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  comment: string;
  page?: number;
  timestamp: string;
}

export interface LegalReview {
  id: string;
  agreementId: string;
  reviewedBy: string;
  reviewedByEmail: string;
  reviewDate: string;
  reviewStatus: ReviewStatus;
  findings: ReviewFinding[];
  riskAssessment: 'low' | 'medium' | 'high' | 'critical';
  recommendations?: string;
  estimatedLiability?: number;
}

export type ReviewStatus = 'pending' | 'in_review' | 'approved' | 'needs_revision' | 'rejected';

export interface ReviewFinding {
  id: string;
  category: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  description: string;
  section?: string;
  suggestedChange?: string;
  status: 'open' | 'resolved' | 'accepted' | 'deferred';
}

export interface LegalNotice {
  id: string;
  noticeType: NoticeType;
  issuedBy: string;
  issuedTo: string;
  issuedDate: string;
  validUntil?: string;
  subject: string;
  content: string;
  references: string[];
  status: 'pending' | 'delivered' | 'acknowledged' | 'expired';
  deliveryProof?: string;
  acknowledgedDate?: string;
  responseRequired: boolean;
  responseDeadline?: string;
  response?: string;
}

export type NoticeType = 'termination' | 'breach' | 'default' | 'cure' | 'default_notice' | 'eviction' | 'other';

export interface LegalAudit {
  id: string;
  agreementId: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details?: Record<string, any>;
  changesSummary?: string;
}

export interface LegalStats {
  totalAgreements: number;
  executedAgreements: number;
  pendingSignatures: number;
  expiredAgreements: number;
  amendmentsCount: number;
  templatesCount: number;
  averageExecutionTime: number;
}
