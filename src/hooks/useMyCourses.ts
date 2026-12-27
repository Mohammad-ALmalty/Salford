import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useCourses } from './useCourses';
import { Course, getProgress } from '../services/course.service';

export type MyCourse = Course & { progress: number; completedAt?: string };

/** كورسات المستخدم مع نسبة التقدّم، الأحدث نشاطاً أولاً */
export const useMyCourses = () => {
  const { record, isRecordLoading, refreshRecord } = useAuth();
  const { courses, isLoading, isError, isRefetching, refresh } = useCourses();

  const mine = useMemo<MyCourse[]>(() => {
    if (!record) return [];
    return courses
      .filter(c => record.purchasedCourses.includes(c.id))
      .map(c => {
        const entry = record.progress.find(p => p.courseId === c.id);
        const progress = getProgress(c, entry?.completedLessons);
        return { ...c, progress, completedAt: progress === 100 ? entry?.updatedAt : undefined, activity: entry?.updatedAt ?? '' };
      })
      .sort((a, b) => b.activity.localeCompare(a.activity));
  }, [courses, record]);

  return {
    courses: mine,
    isLoading: isLoading || isRecordLoading,
    isError: isError || (!record && !isRecordLoading),
    isRefetching,
    refresh: () => Promise.all([refresh(), refreshRecord()]),
  };
};
