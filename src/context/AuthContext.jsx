import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth, db } from '../lib/firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [loading, setLoading] = useState(true);
  // Stores a pending action to execute after login (e.g., add-to-cart)
  const [pendingAction, setPendingActionState] = useState(null);

  // Fetch user profile (role, name, phone) from Firestore profiles collection
  const fetchProfile = useCallback(async (userId) => {
    try {
      setProfileError(null);
      const docRef = doc(db, 'profiles', userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        console.warn('Profile document not found for uid:', userId);
        return null;
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setProfileError(err.message || 'Failed to read Firestore profile.');
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return null;
    const profileData = await fetchProfile(user.uid);
    setProfile(profileData);
    return profileData;
  }, [user, fetchProfile]);

  useEffect(() => {
    // Listen for auth state changes in Firebase
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const profileData = await fetchProfile(currentUser.uid);
        setProfile(profileData);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchProfile]);

  // Sign up with email + password + name + phone
  const signUp = async (email, password, name, phone) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const currentUser = userCredential.user;

      const profileData = {
        name,
        phone: phone || '',
        role: 'customer',
        created_at: new Date().toISOString()
      };

      // Create profile document in Firestore
      await setDoc(doc(db, 'profiles', currentUser.uid), profileData);
      
      setUser(currentUser);
      setProfile(profileData);

      return { data: { user: currentUser }, error: null };
    } catch (error) {
      console.error('Error signing up:', error);
      return { data: null, error };
    }
  };

  // Sign in with email + password
  const signIn = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { data: userCredential, error: null };
    } catch (error) {
      console.error('Error signing in:', error);
      return { data: null, error };
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setProfile(null);
      setPendingActionState(null);
      sessionStorage.removeItem('pendingAction');
      return { error: null };
    } catch (error) {
      console.error('Error signing out:', error);
      return { error };
    }
  };

  // Store a pending action for post-login execution
  const storePendingAction = useCallback((action) => {
    setPendingActionState(action);
    sessionStorage.setItem('pendingAction', JSON.stringify(action));
  }, []);

  // Get and clear the pending action
  const consumePendingAction = useCallback(() => {
    const action = pendingAction || JSON.parse(sessionStorage.getItem('pendingAction') || 'null');
    setPendingActionState(null);
    sessionStorage.removeItem('pendingAction');
    return action;
  }, [pendingAction]);

  const isAdmin = profile?.role === 'admin';

  const value = {
    session: user, // Alias session to user for compatibility
    user,
    profile,
    profileError,
    loading,
    isAdmin,
    refreshProfile,
    signUp,
    signIn,
    signOut,
    storePendingAction,
    setPendingAction: storePendingAction,
    consumePendingAction,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
