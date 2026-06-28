import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

import { STORAGE_KEYS, SAMPLE_APPS } from '@/constants';
import { User, Device, SharedNotification, AppSettings, AppSharingPreference } from '@/types';
import { generateDeviceId, generateId } from '@/utils/helpers';

interface AppContextType {
  user: User | null;
  isLoadingUser: boolean;
  devices: Device[];
  notifications: SharedNotification[];
  settings: AppSettings;
  setUser: (user: User | null) => Promise<void>;
  updateUsername: (username: string) => Promise<void>;
  updateDeviceName: (deviceName: string) => Promise<void>;
  addDevice: (device: Omit<Device, 'id' | 'isOnline' | 'lastSeen'>) => void;
  updateDevice: (id: string, updates: Partial<Device>) => void;
  removeDevice: (id: string) => void;
  addNotification: (notification: Omit<SharedNotification, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  updateAppPreference: (packageName: string, updates: Partial<AppSharingPreference>) => void;
  isPaired: (deviceId: string) => boolean;
  logout: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  isSharingEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  encryptionEnabled: true,
  autoDiscover: true,
  appPreferences: SAMPLE_APPS.map((app) => ({
    packageName: app.packageName,
    appName: app.name,
    isEnabled: true,
    isHidden: false,
  })),
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [devices, setDevices] = useState<Device[]>([]);
  const [notifications, setNotifications] = useState<SharedNotification[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [userData, devicesData, notificationsData, settingsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.DEVICES),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
      ]);
      if (userData) setUserState(JSON.parse(userData));
      if (devicesData) setDevices(JSON.parse(devicesData));
      if (notificationsData) setNotifications(JSON.parse(notificationsData));
      if (settingsData) setSettings({ ...defaultSettings, ...JSON.parse(settingsData) });
    } catch {
    } finally {
      setIsLoadingUser(false);
    }
  };

  const persistDevices = async (data: Device[]) =>
    AsyncStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(data));

  const persistNotifications = async (data: SharedNotification[]) =>
    AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data));

  const setUser = async (userData: User | null) => {
    setUserState(userData);
    if (userData) await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    else await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  };

  const updateUsername = async (username: string) => {
    if (!user) return;
    const updated = { ...user, username };
    setUserState(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
  };

  const updateDeviceName = async (deviceName: string) => {
    if (!user) return;
    const updated = { ...user, deviceName };
    setUserState(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
  };

  const addDevice = (device: Omit<Device, 'id' | 'isOnline' | 'lastSeen'>) => {
    const newDevice: Device = { ...device, id: generateId(), isOnline: true, lastSeen: new Date() };
    setDevices((prev) => {
      const updated = [...prev.filter((d) => d.ipAddress !== device.ipAddress), newDevice];
      persistDevices(updated);
      return updated;
    });
  };

  const updateDevice = (id: string, updates: Partial<Device>) => {
    setDevices((prev) => {
      const updated = prev.map((d) => (d.id === id ? { ...d, ...updates } : d));
      persistDevices(updated);
      return updated;
    });
  };

  const removeDevice = (id: string) => {
    setDevices((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      persistDevices(updated);
      return updated;
    });
  };

  const addNotification = (notification: Omit<SharedNotification, 'id'>) => {
    const n: SharedNotification = { ...notification, id: generateId(), isRead: false, isHidden: false };
    setNotifications((prev) => {
      const updated = [n, ...prev].slice(0, 1000);
      persistNotifications(updated);
      return updated;
    });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      persistNotifications(updated);
      return updated;
    });
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      persistNotifications(updated);
      return updated;
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    persistNotifications([]);
  };

  const updateSettings = async (updates: Partial<AppSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  };

  const updateAppPreference = (packageName: string, updates: Partial<AppSharingPreference>) => {
    setSettings((prev) => {
      const prefs = prev.appPreferences.map((p) =>
        p.packageName === packageName ? { ...p, ...updates } : p
      );
      if (!prefs.find((p) => p.packageName === packageName)) {
        prefs.push({ packageName, appName: packageName, isEnabled: true, isHidden: false, ...updates });
      }
      const updated = { ...prev, appPreferences: prefs };
      AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      return updated;
    });
  };

  const isPaired = (deviceId: string) => devices.some((d) => d.id === deviceId && d.isPaired);

  const logout = async () => {
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.USER),
      AsyncStorage.removeItem(STORAGE_KEYS.DEVICES),
      AsyncStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS),
    ]);
    setUserState(null);
    setDevices([]);
    setNotifications([]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isLoadingUser,
        devices,
        notifications,
        settings,
        setUser,
        updateUsername,
        updateDeviceName,
        addDevice,
        updateDevice,
        removeDevice,
        addNotification,
        markNotificationRead,
        deleteNotification,
        clearAllNotifications,
        updateSettings,
        updateAppPreference,
        isPaired,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
