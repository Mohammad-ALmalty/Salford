import API from './client';
import { ApiResponse } from './course.api';

export type Category = { _id: string; name: string; emoji?: string; order: number; isActive: boolean };

export const fetchConfigApi = async () =>
  (await API.get<ApiResponse<unknown>>('/config')).data.data;

export const fetchCategoriesApi = async () =>
  (await API.get<ApiResponse<Category[]>>('/categories')).data.data ?? [];
