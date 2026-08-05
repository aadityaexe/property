import { useState, useCallback } from 'react';
import adminService, { AdminStats } from '@/services/adminService';

export function useAdmin() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersPagination, setUsersPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const [properties, setProperties] = useState<any[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(false);
  const [propertiesPagination, setPropertiesPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const getOverviewStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const data = await adminService.getOverviewStats();
      setStats(data);
    } catch (err: any) {
      setStatsError(err.message || 'Failed to fetch admin stats');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const getUsers = useCallback(async (page = 1, pageSize = 10, role?: string, search?: string) => {
    setUsersLoading(true);
    try {
      const res = await adminService.getUsers(page, pageSize, role, search);
      if (res.success) {
        setUsers(res.data);
        setUsersPagination({ page: res.page || page, pageSize: res.pageSize || pageSize, total: res.total || res.data.length });
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const getProperties = useCallback(async (page = 1, pageSize = 10, status?: string, search?: string) => {
    setPropertiesLoading(true);
    try {
      const res = await adminService.getProperties(page, pageSize, status, search);
      if (res.success) {
        setProperties(res.data);
        setPropertiesPagination({ page: res.page || page, pageSize: res.pageSize || pageSize, total: res.total || res.data.length });
      }
    } catch (err) {
      console.error('Error fetching properties:', err);
    } finally {
      setPropertiesLoading(false);
    }
  }, []);

  const updatePropertyStatus = useCallback(async (propertyId: string, status: string, rejectionReason?: string) => {
    const res = await adminService.updatePropertyStatus(propertyId, status, rejectionReason);
    if (res.success) {
      setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status, rejectionReason } : p));
    }
    return res;
  }, []);

  return {
    stats,
    statsLoading,
    statsError,
    getOverviewStats,
    users,
    usersLoading,
    usersPagination,
    getUsers,
    properties,
    propertiesLoading,
    propertiesPagination,
    getProperties,
    updatePropertyStatus,
  };
}

export default useAdmin;
