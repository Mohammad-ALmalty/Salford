import React, { useEffect } from 'react';
import { AppState, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AppConfigProvider } from './src/context/AppConfigContext';
import { AuthProvider } from './src/context/AuthContext';
import { BookmarksProvider } from './src/context/BookmarksContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import AppNavigator from './src/navigation/AppNavigator';
import { fcmService } from './src/services/fcm.service';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, gcTime: 30 * 60_000, retry: 1 } },
});

const ThemedStatusBar = () => {
  const { isDark } = useTheme();
  return <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />;
};

const App = () => {
  useEffect(() => {
    // تحديث البيانات القديمة عند العودة للتطبيق من الخلفية
    const appState = AppState.addEventListener('change', state => focusManager.setFocused(state === 'active'));
    const unsubscribeFCM = fcmService.listenToForegroundMessages();
    fcmService
      .registerAppWithFCM()
      .then(fcmService.requestPermission)
      .catch(error => console.warn('Push notifications unavailable:', error));
    return () => {
      appState.remove();
      unsubscribeFCM();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AppConfigProvider>
          <ThemeProvider>
            <AuthProvider>
              <BookmarksProvider>
                <ThemedStatusBar />
                <AppNavigator />
              </BookmarksProvider>
            </AuthProvider>
          </ThemeProvider>
        </AppConfigProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export default App;
