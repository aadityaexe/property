// Documents Module TypeScript types

export interface Document {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  documentType: DocumentType;
  title: string;
  description?: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadDate: string;
  expiryDate?: string;
  status: DocumentStatus;
  visibility: 'private' | 'shared' | 'public';
  tags: string[];
  category: string;
  version: number;
  versionHistory: DocumentVersion[];
  metadata: DocumentMetadata;
  sharedWith: SharedAccess[];
  comments: DocumentComment[];
  attachments?: string[];
}

export type DocumentType = 
  | 'property_deed'
  | 'sale_agreement'
  | 'rental_agreement'
  | 'lease_deed'
  | 'power_of_attorney'
  | 'identity_proof'
  | 'address_proof'
  | 'bank_statement'
  | 'income_proof'
  | 'property_tax_receipt'
  | 'survey_report'
  | 'title_insurance'
  | 'insurance_policy'
  | 'inspection_report'
  | 'appraisal_report'
  | 'other';

export type DocumentStatus = 'draft' | 'active' | 'archived' | 'expired' | 'deleted';

export interface DocumentVersion {
  versionNumber: number;
  uploadedDate: string;
  uploadedBy: string;
  fileUrl: string;
  changes?: string;
}

export interface DocumentMetadata {
  author?: string;
  createdDate?: string;
  modifiedDate?: string;
  pages?: number;
  language?: string;
  encoding?: string;
  customFields?: Record<string, any>;
}

export interface SharedAccess {
  id: string;
  sharedWith: string;
  sharedWithEmail: string;
  accessLevel: 'view' | 'comment' | 'edit' | 'download';
  sharedDate: string;
  expiryDate?: string;
  shareMessage?: string;
  acceptedDate?: string;
}

export interface DocumentComment {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  comment: string;
  page?: number;
  position?: {
    x: number;
    y: number;
  };
  createdDate: string;
  updatedDate?: string;
  replies: CommentReply[];
}

export interface CommentReply {
  id: string;
  commentId: string;
  userId: string;
  userName: string;
  reply: string;
  createdDate: string;
  updatedDate?: string;
}

export interface DocumentFolder {
  id: string;
  name: string;
  description?: string;
  parentFolderId?: string;
  userId: string;
  icon?: string;
  color?: string;
  createdDate: string;
  updatedDate: string;
  documents: Document[];
  subFolders: DocumentFolder[];
  totalSize: number;
  itemCount: number;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  templateType: DocumentType;
  content: string;
  variables: string[];
  isPublic: boolean;
  createdBy: string;
  createdDate: string;
  downloads: number;
  rating: number;
  reviews: number;
}

export interface DocumentSignature {
  id: string;
  documentId: string;
  signingParties: SigningParty[];
  status: SignatureStatus;
  createdDate: string;
  completedDate?: string;
  expiryDate?: string;
  signingOrder: number[];
  reminders?: SignatureReminder[];
  auditLog: SignatureAuditLog[];
}

export interface SigningParty {
  id: string;
  email: string;
  name: string;
  role: string;
  status: 'pending' | 'signed' | 'declined' | 'expired';
  signedDate?: string;
  signatureData?: {
    x: number;
    y: number;
    page: number;
    timestamp: string;
    ipAddress: string;
  };
  declineReason?: string;
}

export type SignatureStatus = 'pending' | 'partially_signed' | 'signed' | 'expired' | 'declined' | 'cancelled';

export interface SignatureReminder {
  id: string;
  signingPartyId: string;
  reminderDate: string;
  reminderCount: number;
}

export interface SignatureAuditLog {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details?: string;
}

export interface DocumentOCR {
  id: string;
  documentId: string;
  status: OCRStatus;
  extractedText: string;
  confidence: number;
  processedDate: string;
  extractedData: Record<string, any>;
  tables?: OCRTable[];
  errors?: string[];
}

export type OCRStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface OCRTable {
  id: string;
  name?: string;
  rows: OCRRow[];
}

export interface OCRRow {
  cells: string[];
}

export interface DocumentAudit {
  id: string;
  documentId: string;
  action: AuditAction;
  performedBy: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}

export type AuditAction = 'created' | 'uploaded' | 'viewed' | 'downloaded' | 'shared' | 'edited' | 'deleted' | 'restored' | 'signed';

export interface DocumentSearch {
  id: string;
  query: string;
  results: DocumentSearchResult[];
  searchDate: string;
  userId: string;
}

export interface DocumentSearchResult {
  documentId: string;
  title: string;
  snippet?: string;
  relevanceScore: number;
  documentType: DocumentType;
}

export interface DocumentStats {
  totalDocuments: number;
  totalSize: number;
  totalShares: number;
  documentsNeedingSignature: number;
  expiringDocuments: number;
  averageDocumentAge: number;
}
