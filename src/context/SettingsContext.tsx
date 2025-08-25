import React, { createContext, useContext, useEffect, useState } from 'react';

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  phone: string;
  avatar: string;
}

export interface SystemSettings {
  garageName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  timezone: string;
  dateFormat: string;
  theme: 'light' | 'dark' | 'auto';
  language: string;
}

export interface NotificationsSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  lowStockAlerts: boolean;
  appointmentReminders: boolean;
  jobCompletionAlerts: boolean;
  paymentReminders: boolean;
}

interface SettingsContextValue {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  systemSettings: SystemSettings;
  setSystemSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  notifications: NotificationsSettings;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationsSettings>>;
}

const defaultUserProfile: UserProfile = {
  name: 'Admin User',
  email: 'admin@autopro.com',
  role: 'Administrator',
  phone: '+1 (555) 123-4567',
  avatar: '',
};

const defaultSystemSettings: SystemSettings = {
  garageName: 'AutoPro Garage',
  address: '123 Main Street, Anytown, AT 12345',
  phone: '+1 (555) 987-6543',
  email: 'info@autoprogarage.com',
  currency: 'USD',
  timezone: 'America/New_York',
  dateFormat: 'MM/DD/YYYY',
  language: 'English',
  theme: 'light',
};

const defaultNotifications: NotificationsSettings = {
  emailNotifications: true,
  smsNotifications: false,
  lowStockAlerts: true,
  appointmentReminders: true,
  jobCompletionAlerts: true,
  paymentReminders: true,
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const stored = localStorage.getItem('userProfile');
    return stored ? JSON.parse(stored) : defaultUserProfile;
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => {
    const stored = localStorage.getItem('systemSettings');
    return stored ? JSON.parse(stored) : defaultSystemSettings;
  });

  const [notifications, setNotifications] = useState<NotificationsSettings>(() => {
    const stored = localStorage.getItem('notificationsSettings');
    return stored ? JSON.parse(stored) : defaultNotifications;
  });

  // Persist to localStorage whenever a setting changes
  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  // Apply theme on changes
  useEffect(() => {
    const root = document.documentElement;
    if (systemSettings.theme === 'dark') {
      root.classList.add('dark');
    } else if (systemSettings.theme === 'light') {
      root.classList.remove('dark');
    } else if (systemSettings.theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    }
  }, [systemSettings.theme]);

  useEffect(() => {
    localStorage.setItem('notificationsSettings', JSON.stringify(notifications));
  }, [notifications]);

  const value: SettingsContextValue = {
    userProfile,
    setUserProfile,
    systemSettings,
    setSystemSettings,
    notifications,
    setNotifications,
  };

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
