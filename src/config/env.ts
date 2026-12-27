import { Platform } from 'react-native';

// عنوان السيرفر لنسخة Release (يجب أن يكون https).
// رابط trycloudflare مؤقت: يتغيّر مع كل تشغيل للنفق، وعندها يلزم بناء APK جديد.
const RELEASE_URL = 'https://orange-wrap-respect-combining.trycloudflare.com';

// التطوير: هاتف عبر USB مع adb reverse tcp:8000 tcp:8000، أو false للمحاكي.
const IS_PHYSICAL_DEVICE = true;
const DEV_HOST = !IS_PHYSICAL_DEVICE && Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const BASE_URL = __DEV__ ? `http://${DEV_HOST}:8000` : RELEASE_URL;

export const API_URL = `${BASE_URL}/api`;
