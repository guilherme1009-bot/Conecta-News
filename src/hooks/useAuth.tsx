import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';
import type { Profile, UserRole } from '@/types';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    session: null,
    user: null,
    profile: null,
    role: null,
    loading: true,
  });

  const loadProfile = async (userId: string): Promise<{ profile: Profile | null; role: UserRole | null }> => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    const { data: roleRow } = await supabase
      .from('roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    return { profile: profile as Profile | null, role: (roleRow?.role as UserRole) ?? null };
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        loadProfile(data.session.user.id).then(({ profile, role }) => {
          if (!mounted) return;
          setState({ session: data.session, user: data.session.user, profile, role, loading: false });
        });
      } else {
        setState({ session: null, user: null, profile: null, role: null, loading: false });
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (!mounted) return;
        if (session?.user) {
          const { profile, role } = await loadProfile(session.user.id);
          if (!mounted) return;
          setState({ session, user: session.user, profile, role, loading: false });
        } else {
          setState({ session: null, user: null, profile: null, role: null, loading: false });
        }
      })();
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setState({ session: null, user: null, profile: null, role: null, loading: false });
  };

  const refresh = async () => {
    if (state.user) {
      const { profile, role } = await loadProfile(state.user.id);
      setState((s) => ({ ...s, profile, role }));
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
