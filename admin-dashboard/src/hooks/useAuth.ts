import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '../firebase';

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsubAuth();
  }, []);

  const handleLogin = async () => {
    setLoginError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Login failed:", error);
      let message = "Login failed. Please try again.";
      
      if (error.code === 'auth/popup-closed-by-user') {
        message = "Login window was closed before completion. Please try again.";
      } else if (error.code === 'auth/popup-blocked') {
        message = "Popup was blocked by your browser. Please allow popups or try opening the app in a new tab.";
      } else if (error.code === 'auth/cancelled-popup-request') {
        message = "Previous login attempt was cancelled. Please try again.";
      } else if (error.message) {
        message = error.message;
      }
      
      setLoginError(message);
      setTimeout(() => setLoginError(null), 5000);
    }
  };

  const handleLogout = () => signOut(auth);

  return { currentUser, loading, loginError, handleLogin, handleLogout };
};
