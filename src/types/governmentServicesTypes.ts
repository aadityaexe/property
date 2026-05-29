// Government Services-related TypeScript types

export interface GovtServiceRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  serviceType: GovtServiceType;
  propertyId?: string;
  propertyAddress?: string;
  status: ServiceStatus;
  requestDate: string;
  completedDate?: string;
  estimatedCompletionDate: string;
  cost: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  documents: GovtDocument[];
  remarks?: string;
  refreshToken?: string;
}

export type GovtServiceType =
  | 'rta_registration'
  | 'mutation'
  | 'property_tax_assessment'
  | 'license_verification'
  | 'tds_compliance'
  | 'income_tax_filing'
  | 'land_record_update'
  | 'title_deed_registration'
  | 'lease_deed_registration'
  | 'partition_deed_registration'
  | 'gift_deed_registration'
  | 'power_of_attorney'
  | 'gpa_registration'
  | 'no_objection_certificate';

export type ServiceStatus = 'pending' | 'submitted' | 'processing' | 'verified' | 'completed' | 'rejected';

export interface GovtDocument {
  id: string;
  serviceRequestId: string;
  documentName: string;
  documentType: GovtDocumentType;
  fileUrl: string;
  uploadDate: string;
  status: 'submitted' | 'verified' | 'rejected';
  rejectionReason?: string;
  verifiedDate?: string;
}

export type GovtDocumentType =
  | 'property_deed'
  | 'sale_agreement'
  | 'registration_receipt'
  | 'tax_receipt'
  | 'mutation_form'
  | 'legal_heir_certificate'
  | 'affidavit'
  | 'aadhar'
  | 'pan'
  | 'passport'
  | 'identity_proof'
  | 'address_proof'
  | 'bank_statement'
  | 'power_of_attorney'
  | 'court_order'
  | 'survey_report';

export interface RTARegistration {
  id: string;
  serviceRequestId: string;
  registrationNumber: string;
  registrationDate: string;
  propertyDetails: {
    address: string;
    area: number;
    units: string;
    description: string;
  };
  buyerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  sellerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  considerationAmount: number;
  stampDuty: number;
  registrationFee: number;
  totalAmount: number;
  status: ServiceStatus;
  certificateUrl?: string;
  rejectionReason?: string;
}

export interface PropertyTaxAssessment {
  id: string;
  serviceRequestId: string;
  assessmentNumber: string;
  assessmentDate: string;
  propertyAddress: string;
  propertyType: string;
  builtupArea: number;
  landArea: number;
  annualRentalValue: number;
  assessedValue: number;
  annualTax: number;
  taxYear: string;
  status: ServiceStatus;
  certificateUrl?: string;
}

export interface MutationRequest {
  id: string;
  serviceRequestId: string;
  mutationNumber: string;
  requestDate: string;
  completedDate?: string;
  propertyDetails: {
    address: string;
    surveyNumber: string;
    oldOwnerName: string;
    newOwnerName: string;
  };
  reasonForMutation: string;
  documents: GovtDocument[];
  status: ServiceStatus;
  certificateUrl?: string;
  rejectionReason?: string;
}

export interface LicenseVerification {
  id: string;
  serviceRequestId: string;
  licenseType: 'broker_license' | 'builder_license' | 'contractor_license';
  licenseNumber: string;
  licenseHolder: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: 'valid' | 'expired' | 'suspended' | 'cancelled' | 'not_found';
  verificationDate: string;
  certificateUrl?: string;
}

export interface TDSCompliance {
  id: string;
  serviceRequestId: string;
  financialYear: string;
  tdsNumber: string;
  totalAmount: number;
  tdsDeducted: number;
  paymentDate: string;
  filingStatus: 'not_filed' | 'filed' | 'verified' | 'rejected';
  certificateUrl?: string;
  status: ServiceStatus;
}

export interface GovtServiceCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  services: {
    type: GovtServiceType;
    name: string;
    description: string;
    estimatedDays: number;
    baseCost: number;
  }[];
}

export interface GovtServiceTimeline {
  id: string;
  serviceRequestId: string;
  eventType: 'submitted' | 'verified' | 'processed' | 'approved' | 'rejected' | 'completed';
  eventDescription: string;
  eventDate: string;
  handledBy?: string;
}

export interface GovtServiceStats {
  totalServices: number;
  completedServices: number;
  pendingServices: number;
  rejectedServices: number;
  averageProcessingTime: number;
  completionRate: number;
  totalSaved: number;
}

export interface ServicePaymentRequest {
  serviceRequestId: string;
  amount: number;
  paymentMethod: 'credit_card' | 'debit_card' | 'net_banking' | 'upi' | 'wallet';
}

export interface ServicePaymentResponse {
  transactionId: string;
  serviceRequestId: string;
  amount: number;
  paymentDate: string;
  status: 'pending' | 'completed' | 'failed';
  receiptUrl?: string;
}
