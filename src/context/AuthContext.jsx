import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  // Stores a pending action to execute after login (e.g., add-to-cart)
  const [pendingAction, setPendingActionState] = useState(null);

  // Fetch user profile (role, name, phone) from profiles table
  const fetchProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }
      return data;
    } catch (err) {
      console.error('Profile fetch error:', err);
      return null;
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        const profileData = await fetchProfile(currentSession.user.id);
        setProfile(profileData);
      }
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user) {
          const profileData = await fetchProfile(currentSession.user.id);
          setProfile(profileData);
        } else {
          setProfile(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  // Sign up with email + password + name + phone
  const signUp = async (email, password, name, phone) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, phone },
      },
    });

    if (error) return { error };

    // Update profile with phone if user was created
    if (data.user) {
      await supabase
        .from('profiles')
        .update({ name, phone })
        .eq('id', data.user.id);
    }

    return { data, error: null };
  };

  // Sign in with email + password
  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  // Sign out
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    setProfile(null);
    setPendingActionState(null);
    sessionStorage.removeItem('pendingAction');
    return { error };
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
    session,
    user,
    profile,
    loading,
    isAdmin,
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
