import { useState, useCallback } from 'react';
import surveyorService from '@/services/surveyorService';

export function useSurveyorData() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksPagination, setTasksPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const [payouts, setPayouts] = useState<any[]>([]);
  const [payoutsLoading, setPayoutsLoading] = useState(false);

  const getTasks = useCallback(async (page = 1, pageSize = 10, status?: string) => {
    setTasksLoading(true);
    try {
      const res = await surveyorService.getTasks(page, pageSize, status);
      if (res.success) {
        setTasks(res.data);
        setTasksPagination({ page: res.page || page, pageSize: res.pageSize || pageSize, total: res.total || res.data.length });
      }
    } catch (err) {
      console.error('Failed to load surveyor tasks', err);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  const getPayouts = useCallback(async () => {
    setPayoutsLoading(true);
    try {
      const res = await surveyorService.getPayouts();
      if (res.success) setPayouts(res.data);
    } catch (err) {
      console.error('Failed to load payouts', err);
    } finally {
      setPayoutsLoading(false);
    }
  }, []);

  return {
    tasks,
    tasksLoading,
    tasksPagination,
    getTasks,
    payouts,
    payoutsLoading,
    getPayouts,
  };
}

export default useSurveyorData;
