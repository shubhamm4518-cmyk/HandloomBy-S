import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'customer';
  phone?: string;
  address?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileDetails: (name: string, phone: string, address: string) => Promise<void>;
  toggleAdminRole: () => Promise<void>; // Direct toggle for testing convenience!
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for simulated session first to bypass real Firebase Auth
    const savedSimulated = sessionStorage.getItem('simulated_user');
    if (savedSimulated) {
      try {
        const parsed = JSON.parse(savedSimulated);
        setUser(parsed.user);
        setProfile(parsed.profile);
        setLoading(false);
        return;
      } catch (err) {
        sessionStorage.removeItem('simulated_user');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (sessionStorage.getItem('simulated_user')) return;
      setUser(currentUser);
      if (currentUser) {
        // Fetch or create profile
        const userDocRef = doc(db, 'users', currentUser.uid);
        try {
          let docSnap;
          try {
            docSnap = await getDoc(userDocRef);
          } catch (e) {
            handleFirestoreError(e, OperationType.GET, `users/${currentUser.uid}`);
            return;
          }
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // Check if this should be default admin (exclusively shravani@handloombyshravani.com)
            const isAdmin = currentUser.email?.toLowerCase() === 'shravani@handloombyshravani.com';
            
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || 'HandloomByShravani Guest',
              role: isAdmin ? 'admin' : 'customer'
            };
            try {
              await setDoc(userDocRef, newProfile);
            } catch (e) {
              handleFirestoreError(e, OperationType.WRITE, `users/${currentUser.uid}`);
              return;
            }
            setProfile(newProfile);
          }
        } catch (e) {
          console.error("Error fetching user profile:", e);
          // Fallback profile if Firestore is restricted/not ready
          setProfile({
            uid: currentUser.uid,
            email: currentUser.email || '',
            displayName: currentUser.displayName || 'HandloomByShravani Guest',
            role: currentUser.email?.toLowerCase() === 'shravani@handloombyshravani.com' ? 'admin' : 'customer'
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e: any) {
      if (e?.code === 'auth/operation-not-allowed' || e?.message?.includes('operation-not-allowed')) {
        console.warn("Firebase Email/Password Authentication is not enabled. Falling back to simulated dealer/admin session.");
        const simUser = {
          uid: 'simulated-admin-uid',
          email: email,
          displayName: 'HandloomByShravani Studio Manager (Simulated)',
          emailVerified: true,
        };
        const simProfile: UserProfile = {
          uid: 'simulated-admin-uid',
          email: email,
          displayName: 'HandloomByShravani Studio Manager (Simulated)',
          role: 'admin',
        };
        sessionStorage.setItem('simulated_user', JSON.stringify({ user: simUser, profile: simProfile }));
        setUser(simUser as any);
        setProfile(simProfile);
        setLoading(false);
        return;
      }
      setLoading(false);
      throw e;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      
      const isAdmin = email.toLowerCase() === 'shravani@handloombyshravani.com';

      const newProfile: UserProfile = {
        uid: result.user.uid,
        email: email,
        displayName: name,
        role: isAdmin ? 'admin' : 'customer'
      };
      try {
        await setDoc(doc(db, 'users', result.user.uid), newProfile);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${result.user.uid}`);
      }
      setProfile(newProfile);
    } catch (e: any) {
      if (e?.code === 'auth/operation-not-allowed' || e?.message?.includes('operation-not-allowed')) {
        console.warn("Firebase Email/Password Authentication is not enabled. Falling back to simulated dealer/admin session.");
        const simUser = {
          uid: 'simulated-admin-uid',
          email: email,
          displayName: name,
          emailVerified: true,
        };
        const simProfile: UserProfile = {
          uid: 'simulated-admin-uid',
          email: email,
          displayName: name,
          role: 'admin',
        };
        sessionStorage.setItem('simulated_user', JSON.stringify({ user: simUser, profile: simProfile }));
        setUser(simUser as any);
        setProfile(simProfile);
        setLoading(false);
        return;
      }
      setLoading(false);
      throw e;
    }
  };

  const logout = async () => {
    setLoading(true);
    sessionStorage.removeItem('simulated_user');
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setLoading(false);
  };

  const updateProfileDetails = async (name: string, phone: string, address: string) => {
    if (!user || !profile) return;
    const updatedProfile: UserProfile = {
      ...profile,
      displayName: name,
      phone,
      address
    };
    try {
      await setDoc(doc(db, 'users', user.uid), updatedProfile);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
    }
    setProfile(updatedProfile);
    await updateProfile(user, { displayName: name });
  };

  const toggleAdminRole = async () => {
    if (!user || !profile) return;
    const newRole = profile.role === 'admin' ? 'customer' : 'admin';
    const updatedProfile: UserProfile = {
      ...profile,
      role: newRole
    };
    try {
      await setDoc(doc(db, 'users', user.uid), updatedProfile);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
    }
    setProfile(updatedProfile);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      login, 
      signup, 
      logout, 
      updateProfileDetails,
      toggleAdminRole
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
