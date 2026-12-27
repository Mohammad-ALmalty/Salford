import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthStackParamList, AUTH_ROUTES } from '../constants/routes';
import { useUI } from '../theme/ThemeProvider';
import OnboardingScreen, { ONBOARDING_KEY } from '../screens/Auth/OnboardingScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import SignUpScreen from '../screens/Auth/SignUpScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
  const ui = useUI();
  const [seenOnboarding, setSeenOnboarding] = useState<boolean>();

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY)
      .then(value => setSeenOnboarding(value === 'true'))
      .catch(() => setSeenOnboarding(false));
  }, []);

  if (seenOnboarding === undefined) return null;

  return (
    <Stack.Navigator
      initialRouteName={seenOnboarding ? AUTH_ROUTES.LOGIN : AUTH_ROUTES.ONBOARDING}
      screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: ui.bg } }}
    >
      <Stack.Screen name={AUTH_ROUTES.ONBOARDING} component={OnboardingScreen} />
      <Stack.Screen name={AUTH_ROUTES.LOGIN} component={LoginScreen} />
      <Stack.Screen name={AUTH_ROUTES.SIGN_UP} component={SignUpScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
