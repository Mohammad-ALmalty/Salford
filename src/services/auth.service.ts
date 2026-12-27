import { InteractionManager } from 'react-native';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { updateProfileApi, syncUserWithBackend } from '../api/user.api';

const waitForInteractions = (): Promise<void> =>
  new Promise(resolve => {
    InteractionManager.runAfterInteractions(() => resolve());
  });

/** المزامنة مع MongoDB تتم تلقائياً في AuthContext بعد نجاح الدخول */
export const authService = {
  login: async (email: string, password: string) =>
    (await auth().signInWithEmailAndPassword(email, password)).user,

  register: async ({ name, email, password }: { name: string; email: string; password: string }) => {
    const { user } = await auth().createUserWithEmailAndPassword(email, password);
    await user.updateProfile({ displayName: name });
    try {
      // المزامنة التلقائية قد تسبق حفظ الاسم، لذلك نثبّته هنا
      await syncUserWithBackend({ firebaseUid: user.uid, email, displayName: name });
      await updateProfileApi(user.uid, { displayName: name });
    } catch (error) {
      console.warn('Backend sync failed after sign up:', error);
    }
    return user;
  },

  resetPassword: (email: string) => auth().sendPasswordResetEmail(email),

  googleSignIn: async (isRetry = false): Promise<FirebaseAuthTypes.User> => {
    try {
      await waitForInteractions();
      if (isRetry) await new Promise<void>(resolve => setTimeout(() => resolve(), 1500));

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (!idToken) throw new Error('Google sign in was cancelled');

      const credential = auth.GoogleAuthProvider.credential(idToken);
      return (await auth().signInWithCredential(credential)).user;
    } catch (error: any) {
      if (!isRetry && (error.message?.includes('activity is null') || error.code === '12500')) {
        return authService.googleSignIn(true);
      }
      throw error;
    }
  },

  /** يحتاج تفعيل Apple من Firebase Console > Authentication */
  appleSignIn: async () => {
    const provider = new auth.OAuthProvider('apple.com');
    return (await auth().signInWithPopup(provider)).user;
  },

  logout: async () => {
    await GoogleSignin.signOut().catch(() => {});
    await auth().signOut();
  },
};
