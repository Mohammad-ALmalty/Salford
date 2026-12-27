import { useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { scheduleService, ScheduleItem } from '../services/schedule.service';
import { apiErrorMessage } from '../api/client';
import { useAuth } from './useAuth';
import { Course } from '../services/course.service';

/** 'YYYY-MM-DD' بتوقيت الجهاز (وليس UTC حتى لا يتغيّر اليوم قرب منتصف الليل) */
export const toDayKey = (value: Date | string) => {
  const d = new Date(value);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
};

const EMPTY: ScheduleItem[] = [];

export const useSchedule = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selected, setSelected] = useState(() => toDayKey(new Date()));
  const key = ['schedule', user?.id];

  const { data: schedule = EMPTY, isLoading } = useQuery({
    queryKey: key,
    queryFn: scheduleService.getAll,
    enabled: !!user,
  });

  const dayItems = useMemo(() => schedule.filter(item => toDayKey(item.date) === selected), [schedule, selected]);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      Alert.alert('Schedule not updated', apiErrorMessage(error));
    }
    queryClient.invalidateQueries({ queryKey: key });
  };

  return {
    dayItems,
    isLoading,
    selected,
    setSelected,
    markComplete: (id: string) => run(() => scheduleService.markComplete(id)),
    /** يضيف الكورس لليوم المختار في الساعة القادمة */
    addToSchedule: (course: Course) => {
      const [year, month, day] = selected.split('-').map(Number);
      const date = new Date(year, month - 1, day, Math.min(new Date().getHours() + 1, 23));
      return run(() => scheduleService.add(course, date.toISOString()));
    },
  };
};
