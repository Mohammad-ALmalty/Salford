import API from '../api/client';
import { AppConfig, Category, Chat, Course, Message, Notification, Order, Stats, User } from '../types';

export const apiService = {
  // Courses
  getCourses: async () => {
    const response = await API.get('/courses?all=true');
    // Map _id to id for compatibility
    return response.data.data.map((c: any) => ({ ...c, id: c._id })) as Course[];
  },

  // Categories
  getCategories: async () => {
    const response = await API.get('/categories');
    return response.data.data.map((c: any) => ({ ...c, id: c._id })) as Category[];
  },

  addCategory: async (category: Omit<Category, 'id'>) => {
    return await API.post('/categories', category);
  },

  updateCategory: async (id: string, changes: Partial<Category>) => {
    return await API.patch(`/categories/${id}`, changes);
  },

  deleteCategory: async (id: string) => {
    return await API.delete(`/categories/${id}`);
  },
  
  saveCourse: async (course: Course) => {
    const { id, enrolledCount, createdAt, updatedAt, ...payload } = course;
    return id ? await API.patch(`/courses/${id}`, payload) : await API.post('/courses', payload);
  },

  deleteCourse: async (id: string) => {
    return await API.delete(`/courses/${id}`);
  },

  // Users
  getUsers: async () => {
    const response = await API.get('/users');
    return response.data.data.map((u: any) => ({ 
      ...u, 
      id: u.firebaseUid,
      uid: u.firebaseUid
    })) as User[];
  },

  saveUser: async (user: User) => {
    const { id, ...data } = user;
    return await API.patch(`/users/${id}`, data);
  },

  deleteUser: async (id: string) => {
    return await API.delete(`/users/${id}`);
  },

  // Stats
  getStats: async () => {
    const response = await API.get('/users/stats');
    return response.data.data as Stats;
  },

  // App content
  getConfig: async () => (await API.get('/config')).data.data as AppConfig,
  saveConfig: async (config: AppConfig) => (await API.put('/config', config)).data.data as AppConfig,

  uploadFile: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return (await API.post('/uploads', form)).data.data.url as string;
  },

  // Orders
  getOrders: async () => {
    const response = await API.get('/orders');
    return response.data.data.map((o: any) => ({ ...o, id: o._id })) as Order[];
  },

  // Notifications
  getNotifications: async () => {
    const response = await API.get('/notifications');
    return response.data.data.map((n: any) => ({ ...n, id: n._id })) as Notification[];
  },

  sendNotification: async (notif: any) => {
    return await API.post('/notifications', notif);
  },

  deleteNotification: async (id: string) => {
    return await API.delete(`/notifications/${id}`);
  },

  // Chats
  getChats: async () => {
    const response = await API.get('/chats/conversations');
    return response.data.data.map((c: any) => ({ ...c, id: c.userId })) as Chat[];
  },

  getMessages: async (chatId: string) => {
    const response = await API.get(`/chats/${chatId}`);
    return response.data.data.map((m: any) => ({ ...m, id: m._id })) as Message[];
  },

  sendMessage: async (chatId: string, userName: string, text: string) => {
    return await API.post('/chats', {
      chatId,
      userName,
      text,
      senderId: 'admin', // Fixed for admin
      senderType: 'admin'
    });
  }
};
