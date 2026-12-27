import API from './client';
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
export const fetchAllCourses = async () => {
  const response = await API.get<ApiResponse<any[]>>('/courses');
  return response.data;
};
export const fetchCourseDetails = async (id: string) => {
  const response = await API.get<ApiResponse<any>>(`/courses/${id}`);
  return response.data;
};