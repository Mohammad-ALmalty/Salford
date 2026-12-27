import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { theme }        from './index';
import { darkColors }   from './darkTheme';
import { colors }       from '../constants/colors';
import { useAppConfig } from '../context/AppConfigContext';

type ThemeMode = 'light' | 'dark' | 'system';
const STORAGE_KEY = 'theme_mode';

/** نسخة أفتح من اللون (#RRGGBB) ليكون النص مقروءاً على الخلفية الداكنة */
const lighten = (hex: string) =>
  '#' + [1, 3, 5].map(i => {
    const channel = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(channel + (255 - channel) * 0.45).toString(16).padStart(2, '0');
  }).join('');

/** ألوان الشاشات: مطابقة لـ Figma، والألوان الأساسية تأتي من الداشبورد */
const buildUI = (isDark: boolean, brand: { primary: string; primaryDark: string; accent: string; background: string }) => ({
  primary: brand.primary,
  // اللون الأساسي عند استخدامه كنص أو أيقونة
  link: isDark ? lighten(brand.primary) : brand.primary,
  navy: brand.primaryDark,
  accent: brand.accent,
  gradient: [brand.primary, brand.primaryDark],
  bg: isDark ? darkColors.background.primary : brand.background,
  card: isDark ? darkColors.background.secondary : '#FFFFFF',
  title: isDark ? '#F0F6FC' : '#1B1B1B',
  body: isDark ? '#C9D1D9' : '#303030',
  muted: isDark ? '#8B949E' : '#6E6E6E',
  placeholder: isDark ? '#8B949E' : '#747688',
  icon: isDark ? '#8B949E' : '#807A7A',
  track: isDark ? '#30363D' : '#E0E0E0',
  // لون النص الأساسي على الكروت: الكحلي لا يُقرأ على خلفية داكنة
  chipText: isDark ? '#F0F6FC' : brand.primaryDark,
  danger: isDark ? '#FF7B72' : '#D93B3B',
});

export type UI = ReturnType<typeof buildUI>;

type ThemeContextValue = {
  theme:   Omit<typeof theme, 'colors'> & { colors: any };
  ui:      UI;
  mode:    ThemeMode;
  isDark:  boolean;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemScheme = useColorScheme();
  const { colors: brand } = useAppConfig();
  // تصميم Figma فاتح، لذلك هو الافتراضي حتى يختار المستخدم غيره
  const [mode, setModeState] = useState<ThemeMode>('light');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved => saved && setModeState(saved as ThemeMode))
      .catch(() => {});
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

  const value = useMemo<ThemeContextValue>(() => {
    const ui = buildUI(isDark, brand);
    const base = isDark ? { ...colors, ...darkColors } : colors;
    return {
      theme: {
        ...theme,
        colors: {
          ...base,
          primary: ui.primary,
          primaryDark: ui.navy,
          background: { ...base.background, primary: ui.bg },
        },
      },
      ui,
      mode,
      isDark,
      setMode: next => {
        setModeState(next);
        AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
      },
    };
  }, [isDark, mode, brand]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

export const useUI = () => useTheme().ui;
