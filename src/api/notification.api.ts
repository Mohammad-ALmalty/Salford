import API from './client';
import { ApiResponse } from './course.api';

export const fetchNotificationsApi = async (userId?: string) => {
  const url = userId ? `/notifications?userId=${userId}` : '/notifications';
  const response = await API.get<ApiResponse<any[]>>(url);
  return response.data;
};
