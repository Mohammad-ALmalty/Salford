import { Platform } from 'react-native';
import API from './client';
import { ApiResponse } from './course.api';

export type CourseProgress = { courseId: string; completedLessons: string[]; updatedAt: string };

export type UserRecord = {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phone?: string;
  plan: string;
  profileStatus: 'active' | 'pending' | 'frozen';
  purchasedCourses: string[];
  bookmarkedCourses: string[];
  progress: CourseProgress[];
  readNotifications: string[];
  preferences: { push: boolean; email: boolean };
};

export type Order = {
  _id: string;
  courseId: string;
  courseName: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  planName?: string;
  paymentMethod: string;
  createdAt: string;
};

const post = async <T>(url: string, body: object) =>
  (await API.post<ApiResponse<T>>(url, body)).data;

export const syncUserWithBackend = (userData: {
  firebaseUid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}) => post<UserRecord>('/users/sync', userData);

export const updateProfileApi = (
  firebaseUid: string,
  data: Partial<Pick<UserRecord, 'displayName' | 'photoURL' | 'phone' | 'preferences'>>
) => post<UserRecord>('/users/profile', { firebaseUid, ...data });

export const enrollCourseApi = (firebaseUid: string, courseId: string) =>
  post<UserRecord>('/users/enroll', { firebaseUid, courseId });

export const toggleBookmarkApi = (firebaseUid: string, courseId: string) =>
  post<string[]>('/users/toggle-bookmark', { firebaseUid, courseId });

export const updateProgressApi = (firebaseUid: string, courseId: string, lessonId: string, completed: boolean) =>
  post<CourseProgress[]>('/users/progress', { firebaseUid, courseId, lessonId, completed });

export const markNotificationsReadApi = (firebaseUid: string, ids: string[]) =>
  post<string[]>('/users/read-notifications', { firebaseUid, ids });

export const updateFcmTokenApi = (firebaseUid: string, token: string) =>
  post<unknown>('/users/update-fcm-token', { firebaseUid, token });

export const createOrderApi = (data: {
  firebaseUid: string;
  courseId: string;
  planId?: string;
  paymentMethod: string;
}) => post<Order>('/orders', data);

export const fetchOrdersApi = async (firebaseUid: string) =>
  (await API.get<ApiResponse<Order[]>>(`/orders/user/${firebaseUid}`)).data.data ?? [];

export const uploadAvatarApi = async (firebaseUid: string, file: { uri: string; type: string; name: string }) => {
  const form = new FormData();
  form.append('file', {
    ...file,
    uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
  } as any);
  const response = await API.post<ApiResponse<{ url: string }>>(`/uploads/avatar/${firebaseUid}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return response.data.data!.url;
};
