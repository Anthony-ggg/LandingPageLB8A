import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, type DocumentData } from 'firebase/firestore';
import { auth, db } from '@/firebase/config';
import type {
  UserProfile,
  AccountStatus,
  StudentCategory,
  RegisterFormData,
  LoginFormData,
  AuthState,
  AuthActions,
} from '@/types/auth';

type AuthContextType = AuthState & AuthActions;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    initialized: false,
  });

  const refreshProfile = useCallback(async (uid: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      // Obtener el custom claim 'admin' desde el token (fuente de verdad)
      const token = await auth.currentUser?.getIdTokenResult(true);
      const isAdmin = token?.claims?.admin === true;

      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        // El rol admin se decide por el custom claim, nunca por el documento
        const profile: UserProfile = isAdmin ? { ...data, role: 'admin', accountStatus: 'approved' } : data;
        setState((prev) => ({ ...prev, profile }));
      } else if (isAdmin) {
        // Admin sin documento en Firestore: crear perfil en memoria
        const profile: UserProfile = {
          uid,
          fullName: auth.currentUser?.displayName || 'Jossbell',
          email: auth.currentUser?.email || '',
          role: 'admin',
          accountStatus: 'approved',
          category: 'new',
          createdAt: null,
          approvedAt: null,
          approvedBy: null,
          updatedAt: null,
        };
        setState((prev) => ({ ...prev, profile }));
      } else {
        setState((prev) => ({ ...prev, profile: null }));
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Esperar a que el perfil esté listo antes de marcar initialized
        setState((prev) => ({ ...prev, user, loading: true, initialized: false }));
        await refreshProfile(user.uid);
        setState((prev) => ({ ...prev, user, loading: false, initialized: true }));
      } else {
        setState({ user: null, profile: null, loading: false, initialized: true });
      }
    });

    return () => unsubscribe();
  }, [refreshProfile]);

  const login = useCallback(
    async (data: LoginFormData) => {
      const { user } = await signInWithEmailAndPassword(auth, data.email, data.password);
      await refreshProfile(user.uid);
    },
    [refreshProfile]
  );

  const register = useCallback(
    async (data: RegisterFormData) => {
      if (data.password !== data.confirmPassword) {
        throw new Error('Las contraseñas no coinciden');
      }
      if (!data.acceptTerms) {
        throw new Error('Debes aceptar los términos y condiciones');
      }

      const { user } = await createUserWithEmailAndPassword(auth, data.email, data.password);

      await updateProfile(user, { displayName: data.fullName });

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        fullName: data.fullName,
        email: data.email,
        role: 'student',
        accountStatus: 'pending',
        category: 'new',
        createdAt: serverTimestamp(),
        approvedAt: null,
        approvedBy: null,
        updatedAt: serverTimestamp(),
      });

      await refreshProfile(user.uid);
    },
    [refreshProfile]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setState({ user: null, profile: null, loading: false, initialized: true });
  }, []);

  const resetPassword = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(auth, email);
    },
    []
  );

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    resetPassword,
    refreshProfile: async () => {
      if (state.user) await refreshProfile(state.user.uid);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
