import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { Address } from '../types';
import { adminEmail, auth, db, requireFirebase } from '../firebase';
import { useLanguage } from './LanguageContext';
import { localizedErrorMessage } from '../utils/localizedError';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress: Address | null;
  role: 'customer' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  saveProfile: (values: Pick<UserProfile, 'name' | 'phone' | 'defaultAddress'>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function syncProfile(firebaseUser: User, changes?: Partial<UserProfile>) {
  const { db: firestore } = requireFirebase();
  const reference = doc(firestore, 'users', firebaseUser.uid);
  const snapshot = await getDoc(reference);
  const existing = snapshot.data() as Partial<UserProfile> | undefined;
  const email = firebaseUser.email ?? '';
  const role = email.trim().toLowerCase() === adminEmail && firebaseUser.emailVerified
    ? 'admin'
    : 'customer';
  const profile: UserProfile = {
    uid: firebaseUser.uid,
    name: changes?.name ?? existing?.name ?? firebaseUser.displayName ?? email.split('@')[0] ?? '',
    email,
    phone: changes?.phone ?? existing?.phone ?? '',
    defaultAddress: changes?.defaultAddress ?? existing?.defaultAddress ?? null,
    role,
    createdAt: existing?.createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(reference, profile, { merge: true });
  return profile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setProfile(null);
      if (!firebaseUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        setProfile(await syncProfile(firebaseUser));
      } catch (error) {
        console.error('Não foi possível carregar o perfil do Firebase:', error);
        toast.error(localizedErrorMessage(error, 'Não foi possível carregar o perfil.', t));
      } finally {
        setLoading(false);
      }
    });
  }, [t]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { auth: firebaseAuth } = requireFirebase();
    const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const isUnverifiedAdmin = email.trim().toLowerCase() === adminEmail && !credential.user.emailVerified;
    if (!isUnverifiedAdmin) return false;

    try {
      await sendEmailVerification(credential.user);
    } finally {
      await signOut(firebaseAuth);
    }
    return true;
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { auth: firebaseAuth } = requireFirebase();
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    await updateProfile(credential.user, { displayName: name });
    setProfile(await syncProfile(credential.user, { name }));
    const isAdminAddress = email.trim().toLowerCase() === adminEmail && !credential.user.emailVerified;
    if (!isAdminAddress) return false;

    try {
      await sendEmailVerification(credential.user);
    } finally {
      await signOut(firebaseAuth);
    }
    return true;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { auth: firebaseAuth } = requireFirebase();
    const credential = await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
    const isUnverifiedAdmin = credential.user.email?.trim().toLowerCase() === adminEmail
      && !credential.user.emailVerified;
    if (!isUnverifiedAdmin) return false;

    try {
      await sendEmailVerification(credential.user);
    } finally {
      await signOut(firebaseAuth);
    }
    return true;
  }, []);

  const signOutUser = useCallback(async () => {
    const { auth: firebaseAuth } = requireFirebase();
    await signOut(firebaseAuth);
    setProfile(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { auth: firebaseAuth } = requireFirebase();
    await sendPasswordResetEmail(firebaseAuth, email);
  }, []);

  const saveProfile = useCallback(async (
    values: Pick<UserProfile, 'name' | 'phone' | 'defaultAddress'>,
  ) => {
    if (!user) throw new Error(t('Inicie sessão para guardar os seus dados.'));
    const nextProfile = await syncProfile(user, values);
    setProfile(nextProfile);
  }, [user, t]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    profile,
    loading,
    isAdmin: Boolean(
      profile?.role === 'admin'
      && user?.emailVerified
      && user.email?.toLowerCase() === adminEmail
      && adminEmail,
    ),
    signIn,
    signUp,
    signInWithGoogle,
    signOutUser,
    resetPassword,
    saveProfile,
  }), [user, profile, loading, signIn, signUp, signInWithGoogle, signOutUser, resetPassword, saveProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
