import axiosInstance from '@/api/axiosInstance';
import { API_ENDPOINTS } from '@/api/apiConfig';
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

class AgentService {
  /**
   * Get agent profile
   */
  async getProfile(): Promise<Agent> {
    try {
      const response = await axiosInstance.get<Agent>(API_ENDPOINTS.AGENT.PROFILE);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update agent profile
   */
  async updateProfile(data: AgentUpdateRequest): Promise<Agent> {
    try {
      const response = await axiosInstance.put<Agent>(API_ENDPOINTS.AGENT.PROFILE, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Upload agent profile image
   */
  async uploadProfileImage(file: File): Promise<{ imageUrl: string }> {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await axiosInstance.post<{ imageUrl: string }>(
        API_ENDPOINTS.AGENT.UPLOAD_IMAGE,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<AgentDashboardStats> {
    try {
      const response = await axiosInstance.get<any>(
        API_ENDPOINTS.AGENT.DASHBOARD_STATS
      );
      return (response.data?.data ?? response.data) as AgentDashboardStats;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get agent listings with pagination and filters
   */
  async getListings(
    page: number = 1,
    pageSize: number = 10,
    status?: string,
    searchQuery?: string
  ): Promise<ListingsResponse> {
    try {
      const params: any = { page, pageSize };
      if (status) params.status = status;
      if (searchQuery) params.search = searchQuery;

      const response = await axiosInstance.get<ListingsResponse>(API_ENDPOINTS.AGENT.LISTINGS, {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get listing details
   */
  async getListingDetail(listingId: string): Promise<Listing> {
    try {
      const url = API_ENDPOINTS.AGENT.LISTING_DETAIL.replace(':id', listingId);
      const response = await axiosInstance.get<Listing>(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new listing
   */
  async createListing(data: ListingCreateRequest): Promise<Listing> {
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('location', data.location);
      formData.append('price', data.price.toString());
      formData.append('beds', data.beds.toString());
      formData.append('baths', data.baths.toString());
      formData.append('area', data.area.toString());
      formData.append('listingType', data.listingType);
      if (data.description) formData.append('description', data.description);
      if (data.features) formData.append('features', JSON.stringify(data.features));
      if (data.images) {
        data.images.forEach((img) => formData.append('images', img));
      }

      const response = await axiosInstance.post<Listing>(API_ENDPOINTS.AGENT.LISTINGS, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update listing
   */
  async updateListing(listingId: string, data: Partial<ListingCreateRequest>): Promise<Listing> {
    try {
      const url = API_ENDPOINTS.AGENT.LISTING_DETAIL.replace(':id', listingId);
      const response = await axiosInstance.put<Listing>(url, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete listing
   */
  async deleteListing(listingId: string): Promise<void> {
    try {
      const url = API_ENDPOINTS.AGENT.LISTING_DETAIL.replace(':id', listingId);
      await axiosInstance.delete(url);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get inquiries for agent
   */
  async getInquiries(
    page: number = 1,
    pageSize: number = 10,
    status?: string,
    priority?: string
  ): Promise<InquiriesResponse> {
    try {
      const params: any = { page, pageSize };
      if (status) params.status = status;
      if (priority) params.priority = priority;

      const response = await axiosInstance.get<InquiriesResponse>(API_ENDPOINTS.AGENT.INQUIRIES, {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get inquiry details
   */
  async getInquiryDetail(inquiryId: string): Promise<Inquiry> {
    try {
      const url = API_ENDPOINTS.AGENT.INQUIRY_DETAIL.replace(':id', inquiryId);
      const response = await axiosInstance.get<Inquiry>(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update inquiry status
   */
  async updateInquiry(inquiryId: string, data: InquiryResponse): Promise<Inquiry> {
    try {
      const url = API_ENDPOINTS.AGENT.INQUIRY_DETAIL.replace(':id', inquiryId);
      const response = await axiosInstance.put<Inquiry>(url, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get commission records with pagination
   */
  async getCommissions(
    page: number = 1,
    pageSize: number = 10,
    status?: string
  ): Promise<CommissionsResponse> {
    try {
      const params: any = { page, pageSize };
      if (status) params.status = status;

      const response = await axiosInstance.get<CommissionsResponse>(
        API_ENDPOINTS.AGENT.COMMISSIONS,
        { params }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(months: number = 6): Promise<PerformanceMetrics[]> {
    try {
      const response = await axiosInstance.get<PerformanceMetrics[]>(
        API_ENDPOINTS.AGENT.PERFORMANCE_METRICS,
        { params: { months } }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Request commission payout
   */
  async requestCommissionPayout(amount: number, notes?: string): Promise<any> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.AGENT.COMMISSION_PAYOUT, {
        amount,
        notes,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get payout history
   */
  async getPayoutHistory(page: number = 1, pageSize: number = 10): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.AGENT.PAYOUT_HISTORY, {
        params: { page, pageSize },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

const agentService = new AgentService();
export default agentService;
