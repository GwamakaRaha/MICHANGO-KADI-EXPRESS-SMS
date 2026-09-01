import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from './firebase';
import {
  onAuthStateChanged,
  User,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  updateProfile,
  signOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  tenantId: string | null;
  error: string | null;
  login: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name?: string) => Promise<void>;
  loginDemo: (name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  tenantId: null,
  error: null,
  login: async () => {},
  loginWithEmail: async () => {},
  registerWithEmail: async () => {},
  loginDemo: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          let userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
            const newTenantId = `tenant-${currentUser.uid}`;
            const userName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
            
            await setDoc(userDocRef, {
              uid: currentUser.uid,
              email: currentUser.email || `${currentUser.uid}@kadi.express`,
              name: userName,
              defaultTenantId: newTenantId,
              role: 'OWNER',
              createdAt: new Date().toISOString()
            });

            await setDoc(doc(db, 'tenants', newTenantId), {
              id: newTenantId,
              ownerId: currentUser.uid,
              name: `${userName}'s Workspace`,
              createdAt: new Date().toISOString(),
              status: 'ACTIVE'
            });

            setTenantId(newTenantId);
          } else {
            const data = userDoc.data();
            setTenantId(data.defaultTenantId || `tenant-${currentUser.uid}`);
          }
        } catch (err: any) {
          console.error("Error setting up user tenant in Firestore:", err);
          setTenantId(`tenant-${currentUser.uid}`);
        }
      } else {
        setTenantId(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Google Popup Auth error:", err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        setError('Madirisha ya popup yamezuiliwa. Tumia barua pepe au Ingia Haraka hapa chini.');
      } else {
        setError(err.message || 'Hitilafu imetokea wakati wa kuingia na Google.');
      }
      throw err;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      console.error("Email login error:", err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Barua pepe au nenosiri sio sahihi. Tafadhali jisajili kama huna akaunti.');
      } else {
        setError(err.message || 'Imeshindwa kuingia na barua pepe.');
      }
      throw err;
    }
  };

  const registerWithEmail = async (email: string, pass: string, name?: string) => {
    setError(null);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      if (name && res.user) {
        await updateProfile(res.user, { displayName: name });
      }
    } catch (err: any) {
      console.error("Email registration error:", err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Barua pepe hii tayari inatumika. Ingia kwenye akaunti yako.');
      } else {
        setError(err.message || 'Imeshindwa kujisajili.');
      }
      throw err;
    }
  };

  const loginDemo = async (name = 'Demo User') => {
    setError(null);
    try {
      const res = await signInAnonymously(auth);
      if (res.user) {
        await updateProfile(res.user, { displayName: name });
      }
    } catch (err: any) {
      console.error("Demo login error:", err);
      setError(err.message || 'Imeshindwa kuingia kama mtumiaji wa majaribio.');
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      tenantId,
      error,
      login,
      loginWithEmail,
      registerWithEmail,
      loginDemo,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

