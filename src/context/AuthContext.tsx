import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { signInAnonymously } from 'firebase/auth';
import { UserProfile } from '@/types';
import { getUserProfile, saveUserProfile } from '@/services/dbService';
import { auth, isFirebaseConfigured } from '@/lib/firebase/config';

interface AppUser {
  uid: string;
  email: string;
  displayName: string;
}

interface AuthContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  isFirebaseLive: boolean;
  toggleTheme: () => Promise<void>;
  retry: () => Promise<void>;
  completeOnboarding: (data: Partial<UserProfile>) => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function createAppUser(uid: string): AppUser {
  return {
    uid,
    email: '',
    displayName: 'SpendWise User',
  };
}

function buildDefaultProfile(user: AppUser): UserProfile {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    locale: 'en-IN',
    monthlyIncomePreference: 'fixed_plus_variable',
    onboardingCompleted: true,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('spendwise_theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });
  const startupStarted = useRef(false);
  const isFirebaseLive = isFirebaseConfigured() && Boolean(auth);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('spendwise_theme', theme);
  }, [theme]);

  const initializeFirebaseProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!auth) {
        throw new Error('Firebase is not configured. Check your Firebase environment variables.');
      }

      await auth.authStateReady();
      const firebaseUser = auth.currentUser ?? (await signInAnonymously(auth)).user;
      const appUser = createAppUser(firebaseUser.uid);
      let userProfile = await getUserProfile(appUser.uid);
      if (!userProfile) {
        userProfile = buildDefaultProfile(appUser);
        await saveUserProfile(userProfile);
      }

      setUser(appUser);
      setProfile(userProfile);
      if (userProfile.theme) {
        setTheme(userProfile.theme);
      }
    } catch (initializationError) {
      console.error('Firebase startup error:', initializationError);
      setError(
        initializationError instanceof Error
          ? initializationError.message
          : 'Could not connect to Firebase Firestore. Check your network and Firestore rules.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (startupStarted.current) return;
    startupStarted.current = true;
    void initializeFirebaseProfile();
  }, [initializeFirebaseProfile]);

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('User profile is not ready.');
    const updatedProfile = {
      ...(profile ?? buildDefaultProfile(user)),
      ...data,
      uid: user.uid,
      updatedAt: new Date().toISOString(),
    };
    await saveUserProfile(updatedProfile);
    setProfile(updatedProfile);
    setError(null);
    if (data.theme) setTheme(data.theme);
  };

  const completeOnboarding = async (data: Partial<UserProfile>) => {
    await updateProfileData({ ...data, onboardingCompleted: true });
  };

  const toggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      await updateProfileData({ theme: nextTheme });
      setError(null);
    } catch (themeError) {
      console.error('Theme update error:', themeError);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        error,
        theme,
        isFirebaseLive,
        toggleTheme,
        retry: initializeFirebaseProfile,
        completeOnboarding,
        updateProfileData,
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
