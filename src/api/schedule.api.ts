import API from './client';
import { ApiResponse } from './course.api';

export const fetchSchedulesApi = async (firebaseUid: string) => {
  const response = await API.get<ApiResponse<any[]>>(`/schedules?firebaseUid=${firebaseUid}`);
  return response.data;
};

export const createScheduleApi = async (scheduleData: any) => {
  const response = await API.post<ApiResponse<any>>('/schedules', scheduleData);
  return response.data;
};

export const updateScheduleStatusApi = async (id: string, completed: boolean) => {
  const response = await API.patch<ApiResponse<any>>(`/schedules/${id}/status`, { completed });
  return response.data;
};

export const deleteScheduleApi = async (id: string) => {
  const response = await API.delete<ApiResponse<any>>(`/schedules/${id}`);
  return response.data;
};
