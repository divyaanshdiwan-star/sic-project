import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { ensureProfile } from '@/lib/profile';

export type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    console.warn('useAuth called outside AuthProvider, returning default values');
    return { user: null, session: null, loading: false, signOut: async () => {} };
  }
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Remove stale demo sessions and their local sample data from earlier versions.
    try {
      [
        'horizon_demo_user',
        'horizon_demo_logged_out',
        'profile_demo-user-horizon-001',
        'skills_demo-user-horizon-001',
      ].forEach((key) => localStorage.removeItem(key));
    } catch {
      // Storage may be unavailable in private browsing; auth still works without it.
    }

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);

      const userId = nextSession?.user?.id;
      if (userId) {
        // Defer other Supabase calls until after the auth callback returns.
        window.setTimeout(() => {
          ensureProfile(userId).catch((error) => {
            console.warn('ensureProfile failed after auth change:', error);
          });
        }, 0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      }
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setSession(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
