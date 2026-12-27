import axios from 'axios';
import { auth } from '../firebase';

export const SERVER_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`;

const API = axios.create({ baseURL: `${SERVER_URL}/api` });

// السيرفر يتحقق من بريد الأدمن بهذا التوكن عند ضبط ADMIN_EMAILS
API.interceptors.request.use(async (config) => {
  const token = await auth.currentUser?.getIdToken().catch(() => null);
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

export const errorMessage = (error: any): string =>
  error?.response?.data?.error ||
  (error?.request ? 'Cannot reach the server. Is the backend running?' : error?.message) ||
  'Something went wrong';

export default API;
