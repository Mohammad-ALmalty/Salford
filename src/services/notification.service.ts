import notifee, { AndroidImportance } from '@notifee/react-native';
import { fetchNotificationsApi } from '../api/notification.api';

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type?: string;
  isGeneral?: boolean;
}

export const toNotification = (n: any): Notification => ({ ...n, id: n._id, date: n.createdAt });

export const notificationService = {
  getAll: async (userId: string): Promise<Notification[]> =>
    ((await fetchNotificationsApi(userId)).data ?? []).map(toNotification),

  display: async (title: string, body: string) => {
    const channelId = await notifee.createChannel({
      id: 'general-notifications',
      name: 'General Notifications',
      importance: AndroidImportance.HIGH,
      vibration: true,
    });
    await notifee.displayNotification({
      title,
      body,
      android: { channelId, pressAction: { id: 'default' }, smallIcon: 'ic_notification', color: '#087E8B' },
      ios: { foregroundPresentationOptions: { badge: true, sound: true, banner: true, list: true } },
    });
  },
};
