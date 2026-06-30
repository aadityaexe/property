/**
 * Shared types for the admin dashboard.
 * Extracted from admin/page.tsx inline interfaces.
 */

export interface DashboardStats {
  totalUsers: number;
  activeListings: number;
  pendingProperties: number;
  totalDocuments: number;
  pendingDocuments: number;
  pendingCommissions: number;
  userRoleData?: { role: string; _count: { _all: number } }[];
  propertyTypeData?: { listingType: string; _count: { _all: number } }[];
  growthData?: { month: string; count: number }[];
  pendingPropertiesList?: AdminProperty[];
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string;
  status: string;
  createdAt: string;
  profile?: { avatarUrl: string | null };
}

export interface AdminProperty {
  id: string;
  title: string;
  description: string | null;
  location: string;
  price: number;
  status: string;
  listingType: string;
  purpose: string;
  beds: number;
  baths: number;
  area: number;
  imageUrl: string | null;
  createdAt: string;
  isVerified?: boolean;
  owner: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
  surveyTasks?: { id: string; status: string; surveyorId: string }[];
  documents?: { id: string; url: string; type: string }[];
}

export interface PropertyFormData {
  title: string;
  location: string;
  price: string;
  listingType: string;
  purpose: string;
  area: string;
  beds: string;
  baths: string;
  description: string;
  imageUrl: string;
  ownerId: string;
}
