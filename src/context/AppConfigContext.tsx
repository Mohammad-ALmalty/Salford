import React, { createContext, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { APP_CONFIG_DEFAULTS, AppConfig, mergeConfig } from '../config/appConfig';
import { fetchConfigApi } from '../api/config.api';
import { getSocket } from '../services/realtime.service';

const CACHE_KEY = 'app_config_v1';

const AppConfigContext = createContext<AppConfig>(APP_CONFIG_DEFAULTS);

/** محتوى التطبيق القادم من الداشبورد: السيرفر ← آخر نسخة محفوظة ← الافتراضي */
export const AppConfigProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();

  const { data: cached } = useQuery({
    queryKey: ['config-cache'],
    queryFn: async () => {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    },
    staleTime: Infinity,
  });

  const { data: remote } = useQuery({
    queryKey: ['config'],
    queryFn: async () => {
      const content = await fetchConfigApi();
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(content));
      return content;
    },
  });

  // أي تعديل من الداشبورد يظهر فوراً بدون إعادة تشغيل التطبيق
  useEffect(() => {
    const socket = getSocket();
    const onUpdate = ({ scope }: { scope: string }) => {
      const keys: Record<string, string[]> = {
        config: ['config'],
        courses: ['courses', 'course'],
        categories: ['categories', 'courses'],
        users: ['me'],
      };
      (keys[scope] ?? []).forEach(key => queryClient.invalidateQueries({ queryKey: [key] }));
    };
    socket.on('content_updated', onUpdate);
    return () => {
      socket.off('content_updated', onUpdate);
    };
  }, [queryClient]);

  const config = useMemo(
    () => mergeConfig(APP_CONFIG_DEFAULTS, remote ?? cached),
    [remote, cached],
  );

  return <AppConfigContext.Provider value={config}>{children}</AppConfigContext.Provider>;
};

export const useAppConfig = () => useContext(AppConfigContext);
