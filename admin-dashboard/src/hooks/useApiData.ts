import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';
import { Course, Category, User, Order, Notification, Chat, Message, Stats } from '../types';

export const useApiData = (activeChatId: string | null, userId: string | undefined) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);

  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [coursesData, usersData, notificationsData, chatsData, ordersData, categoriesData, statsData] = await Promise.all([
        apiService.getCourses(),
        apiService.getUsers(),
        apiService.getNotifications(),
        apiService.getChats(),
        apiService.getOrders(),
        apiService.getCategories(),
        apiService.getStats()
      ]);

      setCourses(coursesData);
      setUsers(usersData);
      setNotifications(notificationsData);
      setChats(chatsData);
      setOrders(ordersData);
      setCategories(categoriesData);
      setStats(statsData);
      setError(null);
    } catch (error) {
      console.error('Failed to refresh data:', error);
      setError(errorMessage(error));
    }
  }, []);

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, [refreshData, userId]); // إعادة التحميل بعد تسجيل دخول الأدمن

  useEffect(() => {
    if (activeChatId) {
      const fetchMessages = async () => {
        try {
          const msgs = await apiService.getMessages(activeChatId);
          setChatMessages(msgs);
        } catch (e) {
          console.error('Error fetching messages:', e);
        }
      };
      fetchMessages();
      const interval = setInterval(fetchMessages, 2000);
      return () => clearInterval(interval);
    } else {
      setChatMessages([]);
    }
  }, [activeChatId]);

  return {
    courses,
    categories,
    users,
    mergedUsers: users,
    orders,
    notifications,
    chats,
    chatMessages,
    setChatMessages,
    stats,
    error,
    refreshData
  };
};
