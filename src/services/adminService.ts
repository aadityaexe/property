import axiosInstance from '@/api/axiosInstance';

export interface AdminStats {
  totalUsers: number;
  totalProperties: number;
  totalInquiries: number;
  totalCases: number;
  pendingApprovals: number;
}

export const adminService = {
  getOverviewStats: async (): Promise<AdminStats> => {
    const res = await axiosInstance.get('/admin/dashboard/overview');
    return res.data.data;
  },

  getUsers: async (page = 1, pageSize = 10, role?: string, search?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (role) params.append('role', role);
    if (search) params.append('search', search);
    const res = await axiosInstance.get(`/admin/users?${params.toString()}`);
    return res.data;
  },

  getProperties: async (page = 1, pageSize = 10, status?: string, search?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.append('status', status);
    if (search) params.append('search', search);
    const res = await axiosInstance.get(`/admin/properties?${params.toString()}`);
    return res.data;
  },

  updatePropertyStatus: async (propertyId: string, status: string, rejectionReason?: string) => {
    const res = await axiosInstance.patch(`/admin/properties`, { id: propertyId, status, rejectionReason });
    return res.data;
  },

  getAuditLogs: async (page = 1, pageSize = 20, entityType?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (entityType) params.append('entityType', entityType);
    const res = await axiosInstance.get(`/admin/audit-logs?${params.toString()}`);
    return res.data;
  }
};

export default adminService;
