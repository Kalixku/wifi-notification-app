export const APP_NAME = 'NotifyLink';
export const APP_VERSION = '1.0.0';

export const DEFAULT_PORT = 54321;
export const DISCOVERY_PORT = 54322;
export const SOCKET_TIMEOUT = 30000;
export const RECONNECT_INTERVAL = 5000;
export const HEARTBEAT_INTERVAL = 10000;

export const STORAGE_KEYS = {
  USER: 'notifylink_user',
  SETTINGS: 'notifylink_settings',
  NOTIFICATIONS: 'notifylink_notifications',
  DEVICES: 'notifylink_devices',
  THEME: 'notifylink_theme',
};

export const SAMPLE_APPS = [
  { packageName: 'com.whatsapp', name: 'WhatsApp' },
  { packageName: 'com.telegram', name: 'Telegram' },
  { packageName: 'com.instagram', name: 'Instagram' },
  { packageName: 'com.twitter', name: 'X' },
  { packageName: 'com.facebook', name: 'Facebook' },
  { packageName: 'com.snapchat', name: 'Snapchat' },
  { packageName: 'com.discord', name: 'Discord' },
  { packageName: 'com.slack', name: 'Slack' },
  { packageName: 'com.gmail', name: 'Gmail' },
  { packageName: 'com.outlook', name: 'Outlook' },
  { packageName: 'com.sms', name: 'Messages' },
  { packageName: 'com.phone', name: 'Phone' },
];
