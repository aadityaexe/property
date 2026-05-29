import { useState, useCallback, useEffect } from 'react';
import agentService from '@/services/agentService';
import {
  Agent,
  AgentDashboardStats,
  Listing,
  Inquiry,
  CommissionRecord,
  PerformanceMetrics,
  AgentUpdateRequest,
  ListingCreateRequest,
  InquiryResponse,
  ListingsResponse,
  InquiriesResponse,
  CommissionsResponse,
} from '@/types/agentTypes';

interface UseAgentState {
  // Profile
  profile: Agent | null;
  profileLoading: boolean;
  profileError: string | null;

  // Dashboard
  dashboardStats: AgentDashboardStats | null;
  statsLoading: boolean;
  statsError: string | null;

  // Listings
  listings: Listing[];
  listingsLoading: boolean;
  listingsError: string | null;
  listingsPagination: {
    page: number;
    pageSize: number;
    total: number;
  };

  // Inquiries
  inquiries: Inquiry[];
  inquiriesLoading: boolean;
  inquiriesError: string | null;
  inquiriesPagination: {
    page: number;
    pageSize: number;
    total: number;
  };

  // Commissions
  commissions: CommissionRecord[];
  commissionsLoading: boolean;
  commissionsError: string | null;
  commissionsPagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  totalCommissionAmount: number;

  // Performance
  performanceMetrics: PerformanceMetrics[];
  performanceLoading: boolean;
  performanceError: string | null;
}

interface UseAgentActions {
  // Profile
  getProfile: () => Promise<void>;
  updateProfile: (data: AgentUpdateRequest) => Promise<void>;
  uploadProfileImage: (file: File) => Promise<string>;

  // Dashboard
  getDashboardStats: () => Promise<void>;

  // Listings
  getListings: (page?: number, pageSize?: number, status?: string, search?: string) => Promise<void>;
  getListingDetail: (id: string) => Promise<Listing>;
  createListing: (data: ListingCreateRequest) => Promise<Listing>;
  updateListing: (id: string, data: Partial<ListingCreateRequest>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;

  // Inquiries
  getInquiries: (page?: number, pageSize?: number, status?: string, priority?: string) => Promise<void>;
  getInquiryDetail: (id: string) => Promise<Inquiry>;
  updateInquiry: (id: string, data: InquiryResponse) => Promise<void>;

  // Commissions
  getCommissions: (page?: number, pageSize?: number, status?: string) => Promise<void>;
  getPerformanceMetrics: (months?: number) => Promise<void>;
  requestCommissionPayout: (amount: number, notes?: string) => Promise<void>;
  getPayoutHistory: (page?: number, pageSize?: number) => Promise<void>;

  // Utilities
  clearErrors: () => void;
}

export const useAgent = (): UseAgentState & UseAgentActions => {
  // Profile State
  const [profile, setProfile] = useState<Agent | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Dashboard State
  const [dashboardStats, setDashboardStats] = useState<AgentDashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Listings State
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [listingsPagination, setListingsPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  // Inquiries State
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);
  const [inquiriesPagination, setInquiriesPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  // Commissions State
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [commissionsLoading, setCommissionsLoading] = useState(false);
  const [commissionsError, setCommissionsError] = useState<string | null>(null);
  const [commissionsPagination, setCommissionsPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [totalCommissionAmount, setTotalCommissionAmount] = useState(0);

  // Performance State
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics[]>([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [performanceError, setPerformanceError] = useState<string | null>(null);

  // Profile Methods
  const getProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const data = await agentService.getProfile();
      setProfile(data);
    } catch (error: any) {
      setProfileError(error?.message || 'Failed to fetch profile');
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (data: AgentUpdateRequest) => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const updated = await agentService.updateProfile(data);
      setProfile(updated);
    } catch (error: any) {
      setProfileError(error?.message || 'Failed to update profile');
      throw error;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const uploadProfileImage = useCallback(async (file: File): Promise<string> => {
    try {
      const result = await agentService.uploadProfileImage(file);
      return result.imageUrl;
    } catch (error: any) {
      setProfileError(error?.message || 'Failed to upload image');
      throw error;
    }
  }, []);

  // Dashboard Methods
  const getDashboardStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const stats = await agentService.getDashboardStats();
      setDashboardStats(stats);
    } catch (error: any) {
      setStatsError(error?.message || 'Failed to fetch dashboard stats');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Listings Methods
  const getListings = useCallback(
    async (page: number = 1, pageSize: number = 10, status?: string, search?: string) => {
      setListingsLoading(true);
      setListingsError(null);
      try {
        const response = await agentService.getListings(page, pageSize, status, search);
        setListings(response.data);
        setListingsPagination({
          page: response.page,
          pageSize: response.pageSize,
          total: response.total,
        });
      } catch (error: any) {
        setListingsError(error?.message || 'Failed to fetch listings');
      } finally {
        setListingsLoading(false);
      }
    },
    []
  );

  const getListingDetail = useCallback(async (id: string): Promise<Listing> => {
    try {
      return await agentService.getListingDetail(id);
    } catch (error: any) {
      setListingsError(error?.message || 'Failed to fetch listing');
      throw error;
    }
  }, []);

  const createListing = useCallback(async (data: ListingCreateRequest): Promise<Listing> => {
    try {
      const listing = await agentService.createListing(data);
      setListings((prev) => [listing, ...prev]);
      return listing;
    } catch (error: any) {
      setListingsError(error?.message || 'Failed to create listing');
      throw error;
    }
  }, []);

  const updateListing = useCallback(async (id: string, data: Partial<ListingCreateRequest>) => {
    try {
      const updated = await agentService.updateListing(id, data);
      setListings((prev) => prev.map((l) => (l.id === id ? updated : l)));
    } catch (error: any) {
      setListingsError(error?.message || 'Failed to update listing');
      throw error;
    }
  }, []);

  const deleteListing = useCallback(async (id: string) => {
    try {
      await agentService.deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch (error: any) {
      setListingsError(error?.message || 'Failed to delete listing');
      throw error;
    }
  }, []);

  // Inquiries Methods
  const getInquiries = useCallback(
    async (page: number = 1, pageSize: number = 10, status?: string, priority?: string) => {
      setInquiriesLoading(true);
      setInquiriesError(null);
      try {
        const response = await agentService.getInquiries(page, pageSize, status, priority);
        setInquiries(response.data);
        setInquiriesPagination({
          page: response.page,
          pageSize: response.pageSize,
          total: response.total,
        });
      } catch (error: any) {
        setInquiriesError(error?.message || 'Failed to fetch inquiries');
      } finally {
        setInquiriesLoading(false);
      }
    },
    []
  );

  const getInquiryDetail = useCallback(async (id: string): Promise<Inquiry> => {
    try {
      return await agentService.getInquiryDetail(id);
    } catch (error: any) {
      setInquiriesError(error?.message || 'Failed to fetch inquiry');
      throw error;
    }
  }, []);

  const updateInquiry = useCallback(async (id: string, data: InquiryResponse) => {
    try {
      const updated = await agentService.updateInquiry(id, data);
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (error: any) {
      setInquiriesError(error?.message || 'Failed to update inquiry');
      throw error;
    }
  }, []);

  // Commissions Methods
  const getCommissions = useCallback(
    async (page: number = 1, pageSize: number = 10, status?: string) => {
      setCommissionsLoading(true);
      setCommissionsError(null);
      try {
        const response = await agentService.getCommissions(page, pageSize, status);
        setCommissions(response.data);
        setCommissionsPagination({
          page: response.page,
          pageSize: response.pageSize,
          total: response.total,
        });
        setTotalCommissionAmount(response.totalAmount);
      } catch (error: any) {
        setCommissionsError(error?.message || 'Failed to fetch commissions');
      } finally {
        setCommissionsLoading(false);
      }
    },
    []
  );

  const getPerformanceMetrics = useCallback(async (months: number = 6) => {
    setPerformanceLoading(true);
    setPerformanceError(null);
    try {
      const metrics = await agentService.getPerformanceMetrics(months);
      setPerformanceMetrics(metrics);
    } catch (error: any) {
      setPerformanceError(error?.message || 'Failed to fetch performance metrics');
    } finally {
      setPerformanceLoading(false);
    }
  }, []);

  const requestCommissionPayout = useCallback(async (amount: number, notes?: string) => {
    try {
      await agentService.requestCommissionPayout(amount, notes);
      // Refresh commissions after payout request
      await getCommissions();
    } catch (error: any) {
      setCommissionsError(error?.message || 'Failed to request payout');
      throw error;
    }
  }, [getCommissions]);

  const getPayoutHistory = useCallback(async (page: number = 1, pageSize: number = 10) => {
    try {
      return await agentService.getPayoutHistory(page, pageSize);
    } catch (error: any) {
      setCommissionsError(error?.message || 'Failed to fetch payout history');
      throw error;
    }
  }, []);

  // Utility Methods
  const clearErrors = useCallback(() => {
    setProfileError(null);
    setStatsError(null);
    setListingsError(null);
    setInquiriesError(null);
    setCommissionsError(null);
    setPerformanceError(null);
  }, []);

  return {
    // Profile State & Methods
    profile,
    profileLoading,
    profileError,
    getProfile,
    updateProfile,
    uploadProfileImage,

    // Dashboard State & Methods
    dashboardStats,
    statsLoading,
    statsError,
    getDashboardStats,

    // Listings State & Methods
    listings,
    listingsLoading,
    listingsError,
    listingsPagination,
    getListings,
    getListingDetail,
    createListing,
    updateListing,
    deleteListing,

    // Inquiries State & Methods
    inquiries,
    inquiriesLoading,
    inquiriesError,
    inquiriesPagination,
    getInquiries,
    getInquiryDetail,
    updateInquiry,

    // Commissions State & Methods
    commissions,
    commissionsLoading,
    commissionsError,
    commissionsPagination,
    totalCommissionAmount,
    getCommissions,
    getPerformanceMetrics,
    performanceMetrics,
    performanceLoading,
    performanceError,
    requestCommissionPayout,
    getPayoutHistory,

    // Utilities
    clearErrors,
  };
};

export default useAgent;
