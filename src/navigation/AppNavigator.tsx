import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { useAuth } from '../hooks/useAuth';
import { useNotificationListener } from '../hooks/useNotifications';
import { useAppConfig } from '../context/AppConfigContext';
import { useUI } from '../theme/ThemeProvider';
import { STACK_ROUTES, AUTH_ROUTES } from '../constants/routes';

import SplashScreen         from '../screens/Auth/SplashScreen';
import SubscriptionScreen   from '../screens/Auth/SubscriptionScreen';
import CourseDetailScreen   from '../screens/Main/CourseDetailScreen';
import CoursePlayerScreen   from '../screens/Main/CoursePlayerScreen';
import InstructorScreen     from '../screens/Main/InstructorScreen';
import SearchResultsScreen  from '../screens/Main/SearchResultsScreen';
import NotificationsScreen  from '../screens/Main/NotificationsScreen';
import EditProfileScreen    from '../screens/Main/EditProfileScreen';
import ChangePasswordScreen from '../screens/Main/ChangePasswordScreen';
import SettingsScreen       from '../screens/Main/SettingsScreen';
import PaymentMethodScreen  from '../screens/Main/PaymentMethodScreen';
import ChatAdminScreen      from '../screens/Main/ChatAdminScreen';
import HistoryScreen        from '../screens/Main/HistoryScreen';
import CertificatesScreen   from '../screens/Main/CertificatesScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { isLoggedIn, isCheckingSession } = useAuth();
  const { splash } = useAppConfig();
  const ui = useUI();
  const [splashDone, setSplashDone] = useState(false);
  useNotificationListener();

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), Math.min(Math.max(splash.durationMs, 0), 10000));
    return () => clearTimeout(timer);
  }, [splash.durationMs]);

  if (isCheckingSession || !splashDone) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: ui.bg } }}
      >
        {isLoggedIn ? (
          <>
            <Stack.Screen name="Main" component={MainNavigator} />
            <Stack.Screen name={STACK_ROUTES.COURSE_DETAIL} component={CourseDetailScreen} />
            <Stack.Screen name={STACK_ROUTES.COURSE_PLAYER} component={CoursePlayerScreen} />
            <Stack.Screen name={STACK_ROUTES.INSTRUCTOR} component={InstructorScreen} />
            <Stack.Screen name={STACK_ROUTES.SEARCH_RESULTS} component={SearchResultsScreen} />
            <Stack.Screen name={STACK_ROUTES.NOTIFICATIONS} component={NotificationsScreen} />
            <Stack.Screen name={STACK_ROUTES.EDIT_PROFILE} component={EditProfileScreen} />
            <Stack.Screen name={STACK_ROUTES.CHANGE_PASSWORD} component={ChangePasswordScreen} />
            <Stack.Screen name={STACK_ROUTES.SETTINGS} component={SettingsScreen} />
            <Stack.Screen name={STACK_ROUTES.CHAT_ADMIN} component={ChatAdminScreen} />
            <Stack.Screen name={STACK_ROUTES.HISTORY} component={HistoryScreen} />
            <Stack.Screen name={STACK_ROUTES.CERTIFICATES} component={CertificatesScreen} />
            <Stack.Screen name={AUTH_ROUTES.SUBSCRIPTION} component={SubscriptionScreen} />
            <Stack.Screen name={STACK_ROUTES.PAYMENT_METHOD} component={PaymentMethodScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} options={{ animation: 'fade' }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
