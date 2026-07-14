import { create } from 'zustand';
import type { AlertItem } from '../types/alert';

interface AlertState {
  alerts: AlertItem[];
  notificationsEnabled: boolean;
  notificationPermission: NotificationPermission | 'default';
  setAlerts: (alerts: AlertItem[]) => void;
  setNotificationsEnabled: (v: boolean) => void;
  setNotificationPermission: (p: NotificationPermission | 'default') => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  notificationsEnabled: false,
  notificationPermission: 'default',
  setAlerts: (alerts) => set({ alerts }),
  setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),
  setNotificationPermission: (p) => set({ notificationPermission: p }),
}));
