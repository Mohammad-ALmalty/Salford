import axios from 'axios';
import auth from '@react-native-firebase/auth';
import { API_URL } from '../config/env';

const API = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// السيرفر يتحقق من الهوية بهذا التوكن عند تفعيل REQUIRE_AUTH
API.interceptors.request.use(async config => {
  const token = await auth().currentUser?.getIdToken().catch(() => null);
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

/** رسالة مفهومة للمستخدم من أي خطأ في الشبكة أو السيرفر */
export const apiErrorMessage = (error: any): string =>
  error?.response?.data?.error ||
  (error?.request ? 'Cannot reach the server. Check your connection and try again.' : error?.message) ||
  'Something went wrong';

export default API;
