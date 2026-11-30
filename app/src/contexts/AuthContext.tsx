import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  ensureUserProfile,
  seedInitialSampleData,
  subscribeContentItems,
  subscribeLaunchTasks,
  subscribeProducts,
} from '../services/firestoreService';
import type { ContentItem, LaunchTask, ProductProfile, UserProfile } from '../types/studio';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  products: ProductProfile[];
  contentItems: ContentItem[];
  launchTasks: LaunchTask[];
  activeProductId: string;
  setActiveProductId: (id: string) => void;
  activeProduct: ProductProfile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<ProductProfile[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [launchTasks, setLaunchTasks] = useState<LaunchTask[]>([]);
  const [activeProductId, setActiveProductId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfileAndSeed = async (firebaseUser: User) => {
    const ensured = await ensureUserProfile({
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      displayName: firebaseUser.displayName || 'Creator',
    });
    setProfile(ensured);
    if (!ensured.seededSampleData) {
      await seedInitialSampleData(firebaseUser.uid);
      setProfile((prev) => (prev ? { ...prev, seededSampleData: true } : prev));
    }
  };

  useEffect(() => {
    let unsubProducts: (() => void) | undefined;
    let unsubContent: (() => void) | undefined;
    let unsubTasks: (() => void) | undefined;

    getRedirectResult(auth).catch((err) => {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    });

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubProducts?.();
      unsubContent?.();
      unsubTasks?.();

      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setProducts([]);
        setContentItems([]);
        setLaunchTasks([]);
        setActiveProductId('');
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      try {
        await loadProfileAndSeed(firebaseUser);
        unsubProducts = subscribeProducts(firebaseUser.uid, (items) => {
          setProducts(items);
          setActiveProductId((prev) => {
            if (prev && items.some((p) => p.id === prev)) return prev;
            return items[0]?.id ?? '';
          });
        });
        unsubContent = subscribeContentItems(firebaseUser.uid, setContentItems);
        unsubTasks = subscribeLaunchTasks(firebaseUser.uid, setLaunchTasks);
      } catch (err) {
        console.error('Failed loading workspace:', err);
        setAuthError(err instanceof Error ? err.message : 'Unable to load workspace data.');
      } finally {
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      unsubProducts?.();
      unsubContent?.();
      unsubTasks?.();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    const isMobileBrowser =
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);
    try {
      if (isMobileBrowser) {
        // Popup sign-in is unreliable on mobile browsers; use the full-page redirect flow.
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (
        code.includes('popup-blocked') ||
        code.includes('popup-closed-by-user') ||
        code.includes('cancelled-popup-request')
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      setAuthError(msg);
      throw error;
    }
  };

  const friendlyEmailError = (error: unknown): string => {
    const code = (error as { code?: string })?.code ?? '';
    if (code.includes('email-already-in-use')) return 'That email already has an account. Try signing in instead.';
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
      return 'Email or password is not correct. Check them and try again, or create a new account.';
    if (code.includes('weak-password')) return 'Password is too weak. Use at least 6 characters.';
    if (code.includes('invalid-email')) return 'That email address does not look valid.';
    if (code.includes('operation-not-allowed')) return 'Email sign-in is not enabled yet. Please use Google sign-in.';
    if (code.includes('too-many-requests')) return 'Too many attempts. Wait a few minutes and try again.';
    return error instanceof Error ? error.message : 'Sign-in failed.';
  };

  const signInWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAuthError(friendlyEmailError(error));
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAuthError(friendlyEmailError(error));
      throw error;
    }
  };

  const signOut = async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  };

  const refreshProfile = async () => {
    if (!user) return;
    const ensured = await ensureUserProfile({
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName || 'Creator',
    });
    setProfile(ensured);
  };

  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0] ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        products,
        contentItems,
        launchTasks,
        activeProductId,
        setActiveProductId,
        activeProduct,
        loading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
