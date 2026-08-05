import axiosInstance from '@/api/axiosInstance';

export const surveyorService = {
  getTasks: async (page = 1, pageSize = 10, status?: string) => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.append('status', status);
    const res = await axiosInstance.get(`/surveyor/tasks?${params.toString()}`);
    return res.data;
  },

  updateTaskStatus: async (taskId: string, status: string, notes?: string) => {
    const res = await axiosInstance.patch(`/surveyor/tasks`, { id: taskId, status, notes });
    return res.data;
  },

  getPayouts: async () => {
    const res = await axiosInstance.get('/surveyor/payout');
    return res.data;
  },

  requestPayout: async (amount: number, bankDetails?: string, notes?: string) => {
    const res = await axiosInstance.post('/surveyor/payout', { amount, bankDetails, notes });
    return res.data;
  }
};

export default surveyorService;
