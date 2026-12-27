import { useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from './useAuth';
import { Course } from '../services/course.service';
import { enrollCourseApi } from '../api/user.api';
import { apiErrorMessage } from '../api/client';
import { AUTH_ROUTES, STACK_ROUTES } from '../constants/routes';

type Target = typeof STACK_ROUTES.COURSE_DETAIL | typeof STACK_ROUTES.COURSE_PLAYER;

/** نقطة واحدة لفتح أي كورس: مشترك ← يفتح، مجاني ← يشترك ثم يفتح، مدفوع ← صفحة الخطط */
export const useOpenCourse = () => {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const { user, record } = useAuth();
  const busy = useRef(false);

  return useCallback(
    async (course: Course, target: Target = STACK_ROUTES.COURSE_DETAIL) => {
      if (busy.current || !user) return;
      const owned = record?.purchasedCourses.includes(course.id);

      if (!owned && !course.isFree) {
        navigation.navigate(AUTH_ROUTES.SUBSCRIPTION, { courseId: course.id });
        return;
      }
      if (!owned) {
        busy.current = true;
        try {
          const response = await enrollCourseApi(user.id, course.id);
          queryClient.setQueryData(['me', user.id], response.data);
        } catch (error) {
          Alert.alert('Could not open this course', apiErrorMessage(error));
          return;
        } finally {
          busy.current = false;
        }
      }
      navigation.navigate(target, { courseId: course.id });
    },
    [navigation, queryClient, record, user],
  );
};
