import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Course, courseService } from '../services/course.service';
import { fetchCategoriesApi } from '../api/config.api';

const EMPTY: Course[] = [];

export type CourseFilters = {
  category?: string;
  query?: string;
  price?: 'all' | 'free' | 'paid';
  sortBy?: 'rating' | 'popular' | 'newest' | 'price';
};

const SORTERS: Record<NonNullable<CourseFilters['sortBy']>, (a: Course, b: Course) => number> = {
  rating: (a, b) => b.rating - a.rating,
  popular: (a, b) => b.enrolledCount - a.enrolledCount || b.reviewsCount - a.reviewsCount,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price: (a, b) => (a.isFree ? 0 : a.price) - (b.isFree ? 0 : b.price),
};

/** الكورسات تُجلب مرة واحدة وتُشارك بين الشاشات، والفلترة تتم محلياً */
export const useCourses = ({ category, query, price = 'all', sortBy }: CourseFilters = {}) => {
  const { data = EMPTY, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['courses'],
    queryFn: courseService.getAll,
  });

  const courses = useMemo(() => {
    const term = query?.trim().toLowerCase();
    const result = data.filter(
      c =>
        (!category || c.category.toLowerCase() === category.toLowerCase()) &&
        (price === 'all' || c.isFree === (price === 'free')) &&
        (!term || [c.title, c.author, c.category].some(v => v.toLowerCase().includes(term))),
    );
    return sortBy ? result.sort(SORTERS[sortBy]) : result;
  }, [data, category, query, price, sortBy]);

  return { courses, isLoading, isError, isRefetching, refresh: refetch };
};

export const useCourse = (id: string) =>
  useQuery({ queryKey: ['course', id], queryFn: () => courseService.getById(id), enabled: !!id });

/** تصنيفات الداشبورد، وإن لم توجد تُستخرج من الكورسات المنشورة */
export const useCategories = () => {
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategoriesApi });
  const { courses } = useCourses();

  return useMemo(() => {
    if (categories?.length) {
      return categories
        .filter(c => c.isActive !== false)
        .map(c => ({ id: c.name.toLowerCase(), label: [c.emoji, c.name].filter(Boolean).join(' ') }));
    }
    return [...new Set(courses.map(c => c.category))].map(id => ({
      id,
      label: id.length <= 2 ? id.toUpperCase() : id.charAt(0).toUpperCase() + id.slice(1),
    }));
  }, [categories, courses]);
};
