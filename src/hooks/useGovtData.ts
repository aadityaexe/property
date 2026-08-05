import { useState, useCallback } from 'react';
import govtService from '@/services/govtService';

export function useGovtData() {
  const [applications, setApplications] = useState<any[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const getApplications = useCallback(async (page = 1, pageSize = 10, status?: string) => {
    setApplicationsLoading(true);
    try {
      const res = await govtService.getApplications(page, pageSize, status);
      if (res.success) {
        setApplications(res.data);
        setPagination({ page: res.page || page, pageSize: res.pageSize || pageSize, total: res.total || res.data.length });
      }
    } catch (err) {
      console.error('Failed to fetch govt applications', err);
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  return {
    applications,
    applicationsLoading,
    pagination,
    getApplications,
  };
}

export default useGovtData;
