import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from './AuthContext';
import { toggleBookmarkApi, UserRecord } from '../api/user.api';
import { apiErrorMessage } from '../api/client';

type BookmarksContextType = {
  savedIds: string[];
  isLoading: boolean;
  isSaved: (courseId: string) => boolean;
  toggle: (courseId: string) => Promise<void>;
  refresh: () => Promise<unknown>;
};

const EMPTY: string[] = [];
const BookmarksContext = createContext<BookmarksContextType | undefined>(undefined);

export const BookmarksProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const { user, record, isRecordLoading, refreshRecord } = useAuth();
  const uid = user?.id;
  const savedIds = record?.bookmarkedCourses ?? EMPTY;

  const toggle = useCallback(
    async (courseId: string) => {
      if (!uid) return;
      const key = ['me', uid];
      const flip = (ids: string[]) =>
        ids.includes(courseId) ? ids.filter(id => id !== courseId) : [...ids, courseId];
      const update = () =>
        queryClient.setQueryData<UserRecord>(key, old =>
          old && { ...old, bookmarkedCourses: flip(old.bookmarkedCourses) });

      update(); // يظهر التغيير فوراً
      try {
        await toggleBookmarkApi(uid, courseId);
      } catch (error) {
        update(); // تراجع
        Alert.alert('Could not update saved courses', apiErrorMessage(error));
      }
    },
    [queryClient, uid],
  );

  const value = useMemo(
    () => ({
      savedIds,
      isLoading: isRecordLoading,
      isSaved: (id: string) => savedIds.includes(id),
      toggle,
      refresh: refreshRecord,
    }),
    [savedIds, isRecordLoading, toggle, refreshRecord],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
};

export const useBookmarksContext = () => {
  const context = useContext(BookmarksContext);
  if (context === undefined) {
    throw new Error('useBookmarksContext must be used within a BookmarksProvider');
  }
  return context;
};
