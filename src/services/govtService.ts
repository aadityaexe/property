import axiosInstance from '@/api/axiosInstance';

export const govtService = {
  getApplications: async (page = 1, pageSize = 10, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.append('status', status);
    const res = await axiosInstance.get(`/govt-services/applications?${params.toString()}`);
    return res.data;
  },

  updateApplicationStatus: async (id: string, status: string, notes?: string) => {
    const res = await axiosInstance.patch('/govt-services/applications', { id, status, notes });
    return res.data;
  }
};

export default govtService;
