import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { authService } from '../services/auth.service';
import { syncUserWithBackend, updateProfileApi, UserRecord } from '../api/user.api';
import { apiErrorMessage } from '../api/client';
import { fcmService } from '../services/fcm.service';
import { joinUserRoom } from '../services/realtime.service';

const REMEMBER_KEY = 'remember_me';

export type User = {
  id: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  plan: string;
};

type Result = { success: boolean; error?: string };
type ProfileChanges = Partial<Pick<UserRecord, 'displayName' | 'photoURL' | 'phone' | 'preferences'>>;

type AuthContextValue = {
  user: User | null;
  /** بيانات المستخدم من MongoDB: المشتريات والتقدّم والإشعارات المقروءة */
  record: UserRecord | null;
  isRecordLoading: boolean;
  refreshRecord: () => Promise<unknown>;
  isCheckingSession: boolean;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  login: (p: { email: string; password: string; rememberMe: boolean }) => Promise<Result>;
  register: (p: { name: string; email: string; password: string }) => Promise<Result>;
  googleSignIn: () => Promise<Result>;
  appleSignIn: () => Promise<Result>;
  resetPassword: (email: string) => Promise<Result>;
  updateProfile: (changes: ProfileChanges) => Promise<Result>;
  logout: () => Promise<void>;
};

const FIREBASE_ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/email-already-in-use': 'This email is already registered. Try logging in.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled yet.',
};

const authErrorMessage = (error: any): string =>
  FIREBASE_ERRORS[error?.code] ?? error?.message ?? 'Something went wrong';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uid = firebaseUser?.uid;

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '823897428185-l9h3s6fma5j9vd5fl0lv11c1o815p7t9.apps.googleusercontent.com',
      offlineAccess: true,
    });

    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      // بدون "Remember Me" تنتهي الجلسة عند إغلاق التطبيق
      const remember = await AsyncStorage.getItem(REMEMBER_KEY).catch(() => null);
      if (remember === 'false' && auth().currentUser) await auth().signOut().catch(() => {});
      if (cancelled) return;
      unsubscribe = auth().onAuthStateChanged(next => {
        setFirebaseUser(next);
        setIsCheckingSession(false);
      });
    })();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const recordQuery = useQuery({
    queryKey: ['me', uid],
    enabled: !!firebaseUser,
    queryFn: async () => {
      const response = await syncUserWithBackend({
        firebaseUid: firebaseUser!.uid,
        email: firebaseUser!.email ?? '',
        displayName: auth().currentUser?.displayName ?? undefined,
        photoURL: firebaseUser!.photoURL ?? undefined,
      });
      return response.data ?? null;
    },
  });
  const record = (uid && recordQuery.data) || null;

  useEffect(() => {
    joinUserRoom(uid);
    if (uid) fcmService.getToken();
  }, [uid]);

  const logout = useCallback(async () => {
    await authService.logout();
    queryClient.removeQueries({ queryKey: ['me'] });
    queryClient.removeQueries({ queryKey: ['orders'] });
    queryClient.removeQueries({ queryKey: ['notifications'] });
  }, [queryClient]);

  // حساب مجمّد من الداشبورد
  useEffect(() => {
    if (record?.profileStatus !== 'frozen') return;
    Alert.alert('Account frozen', 'Your account has been frozen. Please contact support.');
    logout();
  }, [record?.profileStatus, logout]);

  const run = useCallback(async (action: () => Promise<unknown>, rememberMe = true): Promise<Result> => {
    setIsLoading(true);
    setError(null);
    try {
      await AsyncStorage.setItem(REMEMBER_KEY, String(rememberMe));
      await action();
      return { success: true };
    } catch (err: any) {
      const message = authErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (changes: ProfileChanges): Promise<Result> => {
      const current = auth().currentUser;
      if (!current) return { success: false, error: 'You are not logged in' };
      try {
        const response = await updateProfileApi(current.uid, changes);
        queryClient.setQueryData(['me', current.uid], response.data);
        if (changes.displayName) await current.updateProfile({ displayName: changes.displayName });
        return { success: true };
      } catch (err) {
        return { success: false, error: apiErrorMessage(err) };
      }
    },
    [queryClient],
  );

  const { refetch } = recordQuery;
  const value = useMemo<AuthContextValue>(
    () => ({
      user: firebaseUser
        ? {
            id: firebaseUser.uid,
            displayName: record?.displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email ?? '',
            photoURL: record?.photoURL || firebaseUser.photoURL || undefined,
            phone: record?.phone,
            plan: record?.plan ?? 'Free',
          }
        : null,
      record,
      isRecordLoading: recordQuery.isLoading,
      refreshRecord: refetch,
      isCheckingSession,
      isLoggedIn: !!firebaseUser,
      isLoading,
      error,
      clearError: () => setError(null),
      login: ({ email, password, rememberMe }) =>
        run(() => authService.login(email.trim(), password), rememberMe),
      register: payload => run(() => authService.register({ ...payload, email: payload.email.trim() })),
      googleSignIn: () => run(() => authService.googleSignIn()),
      appleSignIn: () => run(() => authService.appleSignIn()),
      resetPassword: email => run(() => authService.resetPassword(email.trim())),
      updateProfile,
      logout,
    }),
    [firebaseUser, record, recordQuery.isLoading, refetch, isCheckingSession, isLoading, error, run, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
