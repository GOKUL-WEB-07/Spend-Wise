import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase/config';
import { UserProfile } from '@/types';
import { getUserProfile, saveUserProfile } from '@/services/dbService';

interface AuthContextType {
  user: User | { uid: string; email: string; displayName: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  isFirebaseLive: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER = {
  uid: 'demo_user_spendwise',
  email: 'gokul@spendwise.app',
  displayName: 'Gokul G',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | typeof DEMO_USER | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isFirebaseLive = isFirebaseConfigured();

  // Load user profile when user changes
  useEffect(() => {
    async function loadProfile(uid: string) {
      try {
        let p = await getUserProfile(uid);
        if (!p) {
          // Initialize fresh profile
          p = {
            uid,
            displayName: user?.displayName || 'User',
            email: user?.email || '',
            currency: 'INR',
            timezone: 'Asia/Kolkata',
            locale: 'en-IN',
            monthlyIncomePreference: 'fixed_plus_variable',
            monthlyIncomeMinor: 6500000,
            monthlyBudgetMinor: 2500000,
            onboardingCompleted: false,
          };
          await saveUserProfile(p);
        }
        setProfile(p);
      } catch (err) {
        console.error('Error loading profile:', err);
      }
    }

    if (user?.uid) {
      loadProfile(user.uid);
    } else {
      setProfile(null);
    }
  }, [user]);

  useEffect(() => {
    if (isFirebaseLive && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // In local demo mode, auto-login with demo user so all screens can be immediately explored
      const savedUser = localStorage.getItem('spendwise_auth_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          setUser(DEMO_USER);
        }
      } else {
        setUser(DEMO_USER);
      }
      setLoading(false);
    }
  }, [isFirebaseLive]);

  const login = async (email: string, pass: string) => {
    if (isFirebaseLive && auth) {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      setUser(cred.user);
    } else {
      const u = { uid: 'user_' + btoa(email).substr(0, 8), email, displayName: email.split('@')[0] };
      setUser(u);
      localStorage.setItem('spendwise_auth_user', JSON.stringify(u));
    }
  };

  const register = async (email: string, pass: string, name: string) => {
    if (isFirebaseLive && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      setUser(cred.user);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        displayName: name,
        email,
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        locale: 'en-IN',
        monthlyIncomePreference: 'fixed',
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
      await saveUserProfile(newProfile);
      setProfile(newProfile);
    } else {
      const u = { uid: 'user_' + btoa(email).substr(0, 8), email, displayName: name };
      setUser(u);
      localStorage.setItem('spendwise_auth_user', JSON.stringify(u));
      const newProfile: UserProfile = {
        uid: u.uid,
        displayName: name,
        email,
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        locale: 'en-IN',
        monthlyIncomePreference: 'fixed',
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
      await saveUserProfile(newProfile);
      setProfile(newProfile);
    }
  };

  const loginWithGoogle = async () => {
    if (isFirebaseLive && auth) {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      setUser(cred.user);
    } else {
      const u = { uid: 'google_user_demo', email: 'google.user@example.com', displayName: 'Google Explorer' };
      setUser(u);
      localStorage.setItem('spendwise_auth_user', JSON.stringify(u));
    }
  };

  const logout = async () => {
    if (isFirebaseLive && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem('spendwise_auth_user');
    }
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (isFirebaseLive && auth) {
      await sendPasswordResetEmail(auth, email);
    } else {
      console.info('Password reset simulated for demo email:', email);
    }
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!profile) return;
    const updated = { ...profile, ...data, updatedAt: new Date().toISOString() };
    await saveUserProfile(updated);
    setProfile(updated);
  };

  const completeOnboarding = async (data: Partial<UserProfile>) => {
    await updateProfileData({ ...data, onboardingCompleted: true });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isFirebaseLive,
        login,
        register,
        loginWithGoogle,
        logout,
        resetPassword,
        updateProfileData,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
