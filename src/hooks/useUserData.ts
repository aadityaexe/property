import { useState, useCallback } from 'react';
import userService from '@/services/userService';

export function useUserData() {
  const [profile, setProfile] = useState<any | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [activities, setActivities] = useState<any[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  const [properties, setProperties] = useState<any[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(false);

  const getProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const res = await userService.getProfile();
      if (res.success) setProfile(res.data);
    } catch (err) {
      console.error('Failed to load user profile', err);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const getActivityFeed = useCallback(async (limit = 30) => {
    setActivityLoading(true);
    try {
      const res = await userService.getActivityFeed(limit);
      if (res.success) setActivities(res.data);
    } catch (err) {
      console.error('Failed to load activity feed', err);
    } finally {
      setActivityLoading(false);
    }
  }, []);

  const getMyProperties = useCallback(async (page = 1, pageSize = 10) => {
    setPropertiesLoading(true);
    try {
      const res = await userService.getMyProperties(page, pageSize);
      if (res.success) setProperties(res.data);
    } catch (err) {
      console.error('Failed to load user properties', err);
    } finally {
      setPropertiesLoading(false);
    }
  }, []);

  return {
    profile,
    profileLoading,
    getProfile,
    activities,
    activityLoading,
    getActivityFeed,
    properties,
    propertiesLoading,
    getMyProperties
  };
}

export default useUserData;
