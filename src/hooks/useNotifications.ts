import { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from './useAuth';
import { Notification, notificationService, toNotification } from '../services/notification.service';
import { markNotificationsReadApi, UserRecord } from '../api/user.api';
import { getSocket } from '../services/realtime.service';

const EMPTY: Notification[] = [];

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const { user, record } = useAuth();
  const uid = user?.id;

  const { data = EMPTY, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['notifications', uid],
    queryFn: () => notificationService.getAll(uid!),
    enabled: !!uid,
  });

  const read = record?.readNotifications;
  const notifications = useMemo(
    () => data.map(n => ({ ...n, isUnread: !!read && !read.includes(n.id) })),
    [data, read],
  );

  const markRead = useCallback(
    async (ids: string[]) => {
      if (!uid || !ids.length) return;
      try {
        const response = await markNotificationsReadApi(uid, ids);
        queryClient.setQueryData<UserRecord>(['me', uid], old =>
          old && { ...old, readNotifications: response.data ?? old.readNotifications });
      } catch (error) {
        console.warn('Could not mark notifications as read:', error);
      }
    },
    [queryClient, uid],
  );

  return {
    notifications,
    unreadCount: notifications.filter(n => n.isUnread).length,
    isLoading,
    isError,
    isRefetching,
    refresh: refetch,
    markRead,
  };
};

/** يُستخدم مرة واحدة في جذر التطبيق: يستقبل الإشعارات اللحظية من الداشبورد */
export const useNotificationListener = () => {
  const queryClient = useQueryClient();
  const { user, record } = useAuth();
  const uid = user?.id;
  const pushEnabled = record?.preferences?.push !== false;

  useEffect(() => {
    if (!uid) return;
    const socket = getSocket();
    const handler = (message: any) => {
      const item = toNotification(message);
      queryClient.setQueryData<Notification[]>(['notifications', uid], (old = []) =>
        old.some(n => n.id === item.id) ? old : [item, ...old]);
      if (pushEnabled) notificationService.display(item.title, item.message).catch(console.warn);
    };
    socket.on('new_notification', handler);
    return () => {
      socket.off('new_notification', handler);
    };
  }, [uid, pushEnabled, queryClient]);
};
