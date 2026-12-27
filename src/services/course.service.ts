import { fetchAllCourses, fetchCourseDetails } from '../api/course.api';

export type Plan = {
  id: string;
  title: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  image?: string;
  badgeText?: string;
};

export type Section = { id?: string; week: string; title: string; duration?: string; videoUrl?: string };

export type Course = {
  id: string;
  title: string;
  author: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  category: string;
  isFree: boolean;
  isNewCourse: boolean;
  isTrending?: boolean;
  isPopular?: boolean;
  description: string;
  duration: string;
  lessonsCount: number;
  chaptersCount: number;
  videoUrl: string;
  sections: Section[];
  plans: Plan[];
  planDescription?: string;
  enrolledCount: number;
  students?: { initial: string; photoURL: string }[];
  createdAt: string;
};

const toCourse = (item: any): Course => ({
  ...item,
  id: item._id,
  sections: item.sections ?? [],
  plans: item.plans ?? [],
  enrolledCount: item.enrolledCount ?? 0,
});

export const courseService = {
  getAll: async (): Promise<Course[]> => ((await fetchAllCourses()).data ?? []).map(toCourse),
  getById: async (id: string): Promise<Course> => toCourse((await fetchCourseDetails(id)).data),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const lessonKey = (section: Section, index: number) => section.id || String(index);

/** نسبة الإكمال. الكورس بدون دروس مفصّلة يُحسب كدرس واحد */
export const getProgress = (course: Course, completedLessons: string[] = []) => {
  const keys = course.sections.length ? course.sections.map(lessonKey) : ['main'];
  return Math.round((keys.filter(k => completedLessons.includes(k)).length / keys.length) * 100);
};

/** '12h 30m' أو '2hr 45min' ← دقائق */
export const parseDuration = (duration = '') => {
  const hours = Number(duration.match(/(\d+(?:\.\d+)?)\s*h/i)?.[1] ?? 0);
  const minutes = Number(duration.match(/(\d+)\s*m/i)?.[1] ?? 0);
  return Math.round(hours * 60 + minutes);
};

export const formatMinutes = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h && `${h}hr`, (m || !h) && `${m}min`].filter(Boolean).join(' ');
};
