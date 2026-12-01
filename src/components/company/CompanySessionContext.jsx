'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiFetch } from '@/components/common/apiFetch';

const CompanySessionContext = createContext(null);

export function CompanySessionProvider({ initialUser = null, initialCompany = null, children }) {
  const [user, setUser] = useState(initialUser);
  const [company, setCompany] = useState(initialCompany);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);

  const refreshSession = useCallback(async () => {
    const res = await apiFetch('/api/auth/me');
    if (res.ok && res.data) {
      if (res.data.user) setUser(res.data.user);
      if (res.data.company !== undefined) setCompany(res.data.company);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    const res = await apiFetch('/api/company/notifications');
    if (res.ok && Array.isArray(res.data?.notifications)) {
      setNotifications(res.data.notifications.slice(0, 6));
      setNotificationsLoaded(true);
    }
  }, []);

  // Load notifications once per portal session (not on every page change)
  useEffect(() => {
    if (!notificationsLoaded) {
      refreshNotifications();
    }
  }, [notificationsLoaded, refreshNotifications]);

  // Listen for profile/company updates anywhere in the portal
  useEffect(() => {
    const handleRefresh = () => {
      refreshSession();
      refreshNotifications();
    };
    window.addEventListener('hv_company_updated', handleRefresh);
    return () => window.removeEventListener('hv_company_updated', handleRefresh);
  }, [refreshSession, refreshNotifications]);

  const value = useMemo(
    () => ({
      user,
      company,
      notifications,
      setUser,
      setCompany,
      setNotifications,
      refreshSession,
      refreshNotifications,
    }),
    [user, company, notifications, refreshSession, refreshNotifications]
  );

  return (
    <CompanySessionContext.Provider value={value}>
      {children}
    </CompanySessionContext.Provider>
  );
}

export function useCompanySession() {
  const ctx = useContext(CompanySessionContext);
  if (!ctx) {
    return {
      user: null,
      company: null,
      notifications: [],
      setUser: () => {},
      setCompany: () => {},
      setNotifications: () => {},
      refreshSession: async () => {},
      refreshNotifications: async () => {},
    };
  }
  return ctx;
}
