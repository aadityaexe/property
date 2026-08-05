import axiosInstance from '@/api/axiosInstance';

export const userService = {
  getProfile: async () => {
    const res = await axiosInstance.get('/user/profile');
    return res.data;
  },

  updateProfile: async (data: any) => {
    const res = await axiosInstance.put('/user/profile', data);
    return res.data;
  },

  getActivityFeed: async (limit = 30) => {
    const res = await axiosInstance.get(`/user/activity?limit=${limit}`);
    return res.data;
  },

  getMyProperties: async (page = 1, pageSize = 10) => {
    const res = await axiosInstance.get(`/user/properties?page=${page}&pageSize=${pageSize}`);
    return res.data;
  },

  getMyInquiries: async (page = 1, pageSize = 10) => {
    const res = await axiosInstance.get(`/user/inquiries?page=${page}&pageSize=${pageSize}`);
    return res.data;
  }
};

export default userService;
