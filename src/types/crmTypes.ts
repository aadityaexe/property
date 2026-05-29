// CRM Module TypeScript types

export interface Contact {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phone2?: string;
  companyName?: string;
  designation?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  profileImage?: string;
  source: ContactSource;
  type: 'lead' | 'client' | 'agent' | 'vendor';
  status: ContactStatus;
  rating: number;
  tags: string[];
  notes?: string;
  createdDate: string;
  lastContactDate?: string;
  nextFollowUp?: string;
}

export type ContactSource = 'website' | 'referral' | 'social_media' | 'advertisement' | 'direct' | 'other';
export type ContactStatus = 'new' | 'contacted' | 'qualified' | 'negotiating' | 'closed' | 'lost';

export interface Deal {
  id: string;
  title: string;
  description?: string;
  clientId: string;
  clientName: string;
  propertyId?: string;
  propertyTitle?: string;
  dealType: DealType;
  stage: DealStage;
  value: number;
  probability: number; // percentage 0-100
  expectedCloseDate: string;
  actualCloseDate?: string;
  createdDate: string;
  updatedDate: string;
  owner: string;
  assignedTo?: string;
  competitors?: string[];
  documents: string[];
  activities: Activity[];
  notes?: string;
}

export type DealType = 'sale' | 'rental' | 'lease' | 'partnership';
export type DealStage = 'prospect' | 'qualification' | 'proposal' | 'negotiation' | 'closing' | 'won' | 'lost';

export interface Activity {
  id: string;
  contactId?: string;
  dealId?: string;
  activityType: ActivityType;
  title: string;
  description?: string;
  dueDate?: string;
  completionDate?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  assignedTo: string;
  createdBy: string;
  attachments: string[];
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'task' | 'note' | 'other';

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  owner: string;
  stages: PipelineStage[];
  deals: Deal[];
  createdDate: string;
  totalValue: number;
  expectedRevenue: number;
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  color: string;
  dealCount: number;
  stageValue: number;
}

export interface CRMStats {
  totalContacts: number;
  totalDeals: number;
  activeDeals: number;
  closedDeals: number;
  totalRevenue: number;
  expectedRevenue: number;
  conversionRate: number;
  averageDealValue: number;
}

export interface LeadScore {
  contactId: string;
  score: number;
  factors: {
    engagementScore: number;
    fitScore: number;
    responseScore: number;
  };
  recommendation: 'hot' | 'warm' | 'cold';
  lastUpdated: string;
}

export interface CallLog {
  id: string;
  contactId: string;
  duration: number; // in seconds
  callDate: string;
  callType: 'incoming' | 'outgoing' | 'missed';
  notes?: string;
  recordingUrl?: string;
  outcome: 'answered' | 'voicemail' | 'busy' | 'no_answer';
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  variables: string[];
  createdBy: string;
  createdDate: string;
}

export interface EmailLog {
  id: string;
  contactId: string;
  subject: string;
  body: string;
  sentDate: string;
  sentBy: string;
  status: 'sent' | 'opened' | 'clicked' | 'bounced';
  openCount: number;
  clickCount: number;
  templateId?: string;
}

export interface TaskReminder {
  id: string;
  taskId: string;
  reminderDate: string;
  reminderTime: string;
  notificationMethod: 'email' | 'sms' | 'push';
  isAcknowledged: boolean;
}

export interface CRMIntegration {
  id: string;
  integationType: string;
  isActive: boolean;
  apiKey?: string;
  lastSync?: string;
  syncFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
}
