import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  firebaseAppConfig,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type { AdminUser } from '../types/cms';

interface FirebaseContextValue {
  user: User | null;
  adminProfile: AdminUser | null;
  authReady: boolean;
  bootstrapLocked: boolean;
  checkingBootstrap: boolean;
  bootstrapError: string | null;
  pendingVerificationEmail: string | null;
  refreshState: () => Promise<void>;
  registerFirstAdminWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<'completed' | 'verification_required'>;
  completePendingEmailBootstrap: (fallbackName?: string) => Promise<boolean>;
  resendVerification: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (bootstrapName?: string) => Promise<'admin' | 'not_admin'>;
  sendResetPasswordEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);
const PENDING_NAME_KEY = 'uu_pending_admin_name';

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [bootstrapLocked, setBootstrapLocked] = useState(true);
  const [checkingBootstrap, setCheckingBootstrap] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  const loadBootstrapStatus = useCallback(async (): Promise<boolean> => {
    setCheckingBootstrap(true);
    setBootstrapError(null);
    try {
      const snap = await getDoc(doc(db, 'config', 'bootstrap'));
      const locked = snap.exists() && snap.data()?.initialized === true;
      setBootstrapLocked(locked);
      return locked;
    } catch (error) {
      // Fallback to public Firestore REST check for config/bootstrap if SDK stream stalled
      try {
        const resp = await fetch(
          `https://firestore.googleapis.com/v1/projects/${firebaseAppConfig.projectId}/databases/${firebaseAppConfig.firestoreDatabaseId}/documents/config/bootstrap`
        );
        if (resp.ok) {
          const payload = (await resp.json()) as {
            fields?: { initialized?: { booleanValue?: boolean } };
          };
          const locked = payload?.fields?.initialized?.booleanValue === true;
          setBootstrapLocked(locked);
          return locked;
        }
        if (resp.status === 404) {
          setBootstrapLocked(false);
          return false;
        }
      } catch {
        // Ignore REST fallback error and surface connection error below
      }
      // If bootstrap doc cannot be read yet, fail closed and surface retry state
      console.error('Failed to read bootstrap status:', error);
      setBootstrapLocked(true);
      setBootstrapError(
        'Could not reach Firestore to verify workspace setup. Check your network connection and retry.'
      );
      return true;
    } finally {
      setCheckingBootstrap(false);
    }
  }, []);

  const loadAdminProfile = useCallback(async (currentUser: User | null): Promise<AdminUser | null> => {
    if (!currentUser || !currentUser.emailVerified) {
      setAdminProfile(null);
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', currentUser.uid));
      if (snap.exists()) {
        const data = snap.data() as AdminUser;
        setAdminProfile(data);
        return data;
      }
      setAdminProfile(null);
      return null;
    } catch {
      setAdminProfile(null);
      return null;
    }
  }, []);

  const refreshState = useCallback(async () => {
    await loadBootstrapStatus();
    const current = auth.currentUser;
    if (current) {
      await current.reload().catch(() => null);
      await current.getIdToken(true).catch(() => null);
      setUser(auth.currentUser);
      await loadAdminProfile(auth.currentUser);
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        setPendingVerificationEmail(auth.currentUser.email);
      } else {
        setPendingVerificationEmail(null);
      }
    }
  }, [loadAdminProfile, loadBootstrapStatus]);

  useEffect(() => {
    testConnection();
    loadBootstrapStatus();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && !nextUser.emailVerified) {
        setPendingVerificationEmail(nextUser.email);
        setAdminProfile(null);
      } else {
        setPendingVerificationEmail(null);
        await loadAdminProfile(nextUser);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [loadAdminProfile, loadBootstrapStatus]);

  const executeAtomicBootstrap = useCallback(
    async (verifiedUser: User, adminName: string) => {
      const rawName = (adminName.trim() || verifiedUser.displayName || '').trim();
      const cleanName = (rawName.length >= 2 ? rawName : 'Administrator').slice(0, 100);
      const batch = writeBatch(db);
      batch.set(doc(db, 'admins', verifiedUser.uid), {
        uid: verifiedUser.uid,
        name: cleanName,
        email: verifiedUser.email || '',
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'config', 'bootstrap'), {
        initialized: true,
        createdAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${verifiedUser.uid}`);
      }
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(PENDING_NAME_KEY);
      }
      setBootstrapLocked(true);
      await loadAdminProfile(verifiedUser);
    },
    [loadAdminProfile]
  );

  const registerFirstAdminWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<'completed' | 'verification_required'> => {
      const locked = await loadBootstrapStatus();
      if (locked) {
        throw new Error('Initial administrator setup is already locked.');
      }

      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });

      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(PENDING_NAME_KEY, name.trim());
      }

      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user);
        setPendingVerificationEmail(cred.user.email);
        return 'verification_required';
      }

      await cred.user.getIdToken(true);
      await executeAtomicBootstrap(cred.user, name.trim());
      return 'completed';
    },
    [executeAtomicBootstrap, loadBootstrapStatus]
  );

  const completePendingEmailBootstrap = useCallback(
    async (fallbackName?: string): Promise<boolean> => {
      const current = auth.currentUser;
      if (!current) return false;
      await current.reload();
      await current.getIdToken(true);
      if (!current.emailVerified) {
        return false;
      }
      setPendingVerificationEmail(null);
      const locked = await loadBootstrapStatus();
      if (locked) {
        await loadAdminProfile(current);
        return true;
      }
      const savedName =
        (typeof window !== 'undefined' ? window.sessionStorage.getItem(PENDING_NAME_KEY) : null) ||
        fallbackName ||
        current.displayName ||
        'Administrator';
      await executeAtomicBootstrap(current, savedName);
      return true;
    },
    [executeAtomicBootstrap, loadAdminProfile, loadBootstrapStatus]
  );

  const resendVerification = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await cred.user.reload();
      await cred.user.getIdToken(true);

      if (!cred.user.emailVerified) {
        setPendingVerificationEmail(cred.user.email);
        throw new Error('Please verify your email address before accessing the admin panel.');
      }

      const locked = await loadBootstrapStatus();
      if (!locked) {
        const savedName =
          (typeof window !== 'undefined' ? window.sessionStorage.getItem(PENDING_NAME_KEY) : null) ||
          cred.user.displayName ||
          'Administrator';
        await executeAtomicBootstrap(cred.user, savedName);
        return;
      }

      const profile = await loadAdminProfile(cred.user);
      if (!profile) {
        await signOut(auth);
        throw new Error('Access denied: this account does not have administrator privileges.');
      }
    },
    [executeAtomicBootstrap, loadAdminProfile, loadBootstrapStatus]
  );

  const signInWithGoogle = useCallback(
    async (bootstrapName?: string): Promise<'admin' | 'not_admin'> => {
      const cred = await signInWithPopup(auth, googleProvider);
      await cred.user.getIdToken(true);
      const locked = await loadBootstrapStatus();

      if (!locked) {
        await executeAtomicBootstrap(
          cred.user,
          bootstrapName?.trim() || cred.user.displayName || 'Administrator'
        );
        return 'admin';
      }

      const profile = await loadAdminProfile(cred.user);
      if (!profile) {
        await signOut(auth);
        return 'not_admin';
      }
      return 'admin';
    },
    [executeAtomicBootstrap, loadAdminProfile, loadBootstrapStatus]
  );

  const sendResetPasswordEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAdminProfile(null);
    setPendingVerificationEmail(null);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        adminProfile,
        authReady,
        bootstrapLocked,
        checkingBootstrap,
        bootstrapError,
        pendingVerificationEmail,
        refreshState,
        registerFirstAdminWithEmail,
        completePendingEmailBootstrap,
        resendVerification,
        signInWithEmail,
        signInWithGoogle,
        sendResetPasswordEmail,
        logout,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return ctx;
}
