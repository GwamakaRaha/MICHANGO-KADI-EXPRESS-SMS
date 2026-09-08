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
      if (currentUser) {
        setUser(currentUser);
        localStorage.removeItem('kadi_local_user');
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          let userDoc = await getDoc(userDocRef);
          const emailLower = (currentUser.email || '').toLowerCase().trim();
          const isSuper = emailLower === 'makajoseph97@gmail.com';
          
          if (!userDoc.exists()) {
            const newTenantId = isSuper ? 'ten-1' : `tenant-${currentUser.uid}`;
            const userName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
            
            await setDoc(userDocRef, {
              uid: currentUser.uid,
              email: currentUser.email || `${currentUser.uid}@kadi.express`,
              name: userName,
              defaultTenantId: newTenantId,
              role: isSuper ? 'SUPER_ADMIN' : 'OWNER',
              systemRole: isSuper ? 'SUPER_ADMIN' : 'TENANT',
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
            // If the user is NOT makajoseph97@gmail.com (e.g. janebatezi@gmail.com),
            // strictly ensure their Firestore doc has TENANT / OWNER role
            if (!isSuper && (data.systemRole === 'SUPER_ADMIN' || data.role === 'SUPER_ADMIN')) {
              try {
                await setDoc(userDocRef, {
                  ...data,
                  systemRole: 'TENANT',
                  role: 'OWNER'
                }, { merge: true });
              } catch (sanitizeErr) {
                console.warn("Could not update user role in Firestore:", sanitizeErr);
              }
            }
            setTenantId(data.defaultTenantId || `tenant-${currentUser.uid}`);
          }
        } catch (err: any) {
          console.error("Error setting up user tenant in Firestore:", err);
          setTenantId(`tenant-${currentUser.uid}`);
        }
      } else {
        const storedLocal = localStorage.getItem('kadi_local_user');
        if (storedLocal) {
          try {
            const parsed = JSON.parse(storedLocal);
            const mockUser = {
              uid: parsed.uid,
              email: parsed.email,
              displayName: parsed.displayName,
              emailVerified: true,
              isAnonymous: false,
              providerData: []
            } as unknown as User;
            setUser(mockUser);
            setTenantId(parsed.tenantId || `tenant-${parsed.uid}`);
          } catch (e) {
            localStorage.removeItem('kadi_local_user');
            setUser(null);
            setTenantId(null);
          }
        } else {
          setUser(null);
          setTenantId(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const createLocalSession = async (email: string, displayName: string) => {
    const cleanId = email.toLowerCase().replace(/[^a-z0-9]/g, '');
    const localUid = `local_${cleanId || 'demo_user'}`;
    const localTenant = `tenant-${localUid}`;

    const mockUser = {
      uid: localUid,
      email: email,
      displayName: displayName,
      emailVerified: true,
      isAnonymous: false,
      providerData: [],
    } as unknown as User;

    try {
      const userDocRef = doc(db, 'users', localUid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: localUid,
          email: email,
          name: displayName,
          defaultTenantId: localTenant,
          role: 'OWNER',
          createdAt: new Date().toISOString()
        });

        await setDoc(doc(db, 'tenants', localTenant), {
          id: localTenant,
          ownerId: localUid,
          name: `${displayName}'s Workspace`,
          createdAt: new Date().toISOString(),
          status: 'ACTIVE'
        });
      }
    } catch (e) {
      console.warn("Could not sync local user document with Firestore:", e);
    }

    localStorage.setItem('kadi_local_user', JSON.stringify({
      uid: localUid,
      email: email,
      displayName: displayName,
      tenantId: localTenant
    }));

    setUser(mockUser);
    setTenantId(localTenant);
    setError(null);
  };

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
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        console.warn("Email/password provider disabled in Firebase Console. Falling back to local account session.");
        await createLocalSession(email, email.split('@')[0]);
        return;
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Barua pepe au nenosiri sio sahihi. Tafadhali jisajili kama huna akaunti.');
        throw err;
      } else {
        setError(err.message || 'Imeshindwa kuingia na barua pepe.');
        throw err;
      }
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
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        console.warn("Email/password provider disabled in Firebase Console. Falling back to local account session.");
        await createLocalSession(email, name || email.split('@')[0]);
        return;
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Barua pepe hii tayari inatumika. Ingia kwenye akaunti yako.');
        throw err;
      } else {
        setError(err.message || 'Imeshindwa kujisajili.');
        throw err;
      }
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
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        console.warn("Anonymous auth disabled in Firebase Console. Falling back to local demo user session.");
        await createLocalSession('demo@kadi.express', name);
        return;
      }
      setError(err.message || 'Imeshindwa kuingia kama mtumiaji wa majaribio.');
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    localStorage.removeItem('kadi_local_user');
    setUser(null);
    setTenantId(null);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("SignOut warning:", e);
    }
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

