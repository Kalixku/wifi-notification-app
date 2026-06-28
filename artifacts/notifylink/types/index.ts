export interface User {
  id: string;
  username: string;
  deviceName: string;
  createdAt: Date;
}

export interface Device {
  id: string;
  name: string;
  ipAddress: string;
  port: number;
  isOnline: boolean;
  lastSeen: Date;
  isPaired: boolean;
  publicKey?: string;
}

export interface SharedNotification {
  id: string;
  appId: string;
  appName: string;
  appIcon?: string;
  title: string;
  content?: string;
  senderName?: string;
  packageName?: string;
  deviceId: string;
  deviceName: string;
  timestamp: Date;
  isRead: boolean;
  isHidden: boolean;
}

export interface AppSharingPreference {
  packageName: string;
  appName: string;
  isEnabled: boolean;
  isHidden: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  isSharingEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  encryptionEnabled: boolean;
  autoDiscover: boolean;
  appPreferences: AppSharingPreference[];
}

export interface QRCodeData {
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  port: number;
  publicKey?: string;
}
