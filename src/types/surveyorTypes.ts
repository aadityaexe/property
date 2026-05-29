// Surveyor-related TypeScript types

export interface SurveyorProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string;
  licenseVerified: boolean;
  specialization: string[];
  experience: number; // in years
  certifications: string[];
  rating: number;
  reviewCount: number;
  profileImage?: string;
  coverImage?: string;
  bio: string;
  servicingAreas: string[];
  languages: string[];
  availability: {
    monday: boolean;
    tuesday: boolean;
    wednesday: boolean;
    thursday: boolean;
    friday: boolean;
    saturday: boolean;
    sunday: boolean;
  };
  bankDetails: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
  };
  verificationStatus: 'pending' | 'verified' | 'rejected';
  joinedDate: string;
  isActive: boolean;
}

export interface SurveyTask {
  id: string;
  surveyorId: string;
  propertyId: string;
  propertyAddress: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  taskType: 'site_visit' | 'boundary_verification' | 'measurement' | 'photo_documentation' | 'legal_verification';
  status: 'assigned' | 'accepted' | 'in-progress' | 'completed' | 'rejected';
  priority: 'low' | 'medium' | 'high';
  scheduledDate: string;
  startTime: string;
  endTime: string;
  completedDate?: string;
  estimatedDuration: number; // in hours
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  taskDetails: string;
  compensation: number;
  paymentStatus: 'pending' | 'approved' | 'paid';
  documents: SurveyDocument[];
  notes?: string;
  rating?: number;
  review?: string;
  nextFollowUp?: string;
}

export interface SurveyDocument {
  id: string;
  taskId: string;
  documentType: 'photo' | 'video' | 'measurement_report' | 'gps_data' | 'boundary_map' | 'notes';
  fileName: string;
  fileUrl: string;
  uploadDate: string;
  size: number; // in MB
  verified: boolean;
}

export interface SurveyorEarnings {
  id: string;
  surveyorId: string;
  period: string; // month-year
  totalTasks: number;
  completedTasks: number;
  totalEarnings: number;
  completedEarnings: number;
  pendingEarnings: number;
  averageRating: number;
  bonusEarned: number;
  deductions: number;
  netEarnings: number;
  payoutDate?: string;
  payoutStatus: 'pending' | 'processed' | 'paid';
}

export interface SurveyorPerformance {
  id: string;
  surveyorId: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  averageRating: number;
  onTimeCompletion: number;
  totalEarnings: number;
  thisMonthEarnings: number;
  totalReviews: number;
  positiveReviews: number;
  joinedDate: string;
  lastTaskDate?: string;
}

export interface SurveyorReview {
  id: string;
  taskId: string;
  surveyorId: string;
  clientName: string;
  clientEmail: string;
  rating: number;
  review: string;
  reviewDate: string;
  isVerified: boolean;
  helpfulCount: number;
}

export interface SurveyorAvailability {
  id: string;
  surveyorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  slots: number; // number of available slots
  bookedSlots: number;
}

export interface SurveyorStats {
  totalSurveyors: number;
  activeSurveyors: number;
  verifiedSurveyors: number;
  pendingVerification: number;
  averageRating: number;
  totalEarningsPaid: number;
  totalTasksCompleted: number;
}

export interface TaskAssignment {
  taskId: string;
  surveyorId: string;
  assignedDate: string;
  dueDate: string;
  compensation: number;
  priority: 'low' | 'medium' | 'high';
}

export interface SurveyorPayoutRequest {
  id: string;
  surveyorId: string;
  amount: number;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  processedDate?: string;
  transactionId?: string;
  bankDetails: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
  };
  remarks?: string;
}
