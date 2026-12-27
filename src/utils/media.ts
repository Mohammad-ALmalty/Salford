import { ImageSourcePropType } from 'react-native';
import { BASE_URL } from '../config/env';

const LOCAL_IMAGES: Record<string, ImageSourcePropType> = {
  onboarding0: require('../assets/figma/ob0.png'),
  onboarding1: require('../assets/figma/ob1.png'),
  onboarding2: require('../assets/figma/ob2.png'),
  onboarding3: require('../assets/figma/ob3.png'),
  itman: require('../assets/my-course-image/itman.png'),
  man: require('../assets/my-course-image/man.png'),
  video: require('../assets/my-course-image/video.png'),
};

const LOCAL_VIDEOS: Record<string, NodeRequire> = {
  videos1: require('../assets/videos/videos1.mp4'),
  videos2: require('../assets/videos/videos2.mp4'),
  videos3: require('../assets/videos/videos3.mp4'),
  videos4: require('../assets/videos/videos4.mp4'),
  videos5: require('../assets/videos/videos5.mp4'),
  videos6: require('../assets/videos/videos6.mp4'),
  videos7: require('../assets/videos/videos7.mp4'),
};

export const FALLBACK_IMAGE = LOCAL_IMAGES.itman;

/** ملفات الداشبورد تُحفظ كمسار نسبي (/uploads/..) حتى تعمل مع أي عنوان سيرفر */
const absoluteUrl = (value: string) => (value.startsWith('/') ? `${BASE_URL}${value}` : value);

/** يقبل: local:name أو /uploads/file أو رابط كامل */
export const resolveImage = (value?: string | null): ImageSourcePropType => {
  const image = value?.trim();
  if (!image) return FALLBACK_IMAGE;
  if (image.startsWith('local:')) return LOCAL_IMAGES[image.slice(6)] ?? FALLBACK_IMAGE;
  return { uri: absoluteUrl(image) };
};

export const resolveVideo = (value?: string | null): { uri: string | NodeRequire } | null => {
  const video = value?.trim();
  if (!video) return null;
  if (video.startsWith('local:')) {
    const name = video.slice(6);
    return name in LOCAL_VIDEOS ? { uri: LOCAL_VIDEOS[name] } : null;
  }
  return { uri: absoluteUrl(video) };
};

const YOUTUBE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;
export const getYoutubeId = (value?: string | null) => value?.match(YOUTUBE)?.[1] ?? null;
