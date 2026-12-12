import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '@/services/api/auth';
import { AUTH_EXPIRED_EVENT } from '@/services/api/client';

import type { AuthUser } from '@/types/dashboard';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  login: (email: string, password: string, type: 'staff' | 'student') => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const refresh = useCallback(async () => {
    try {
      const data = await authApi.me();
      if (data.user && (data.authenticated !== false)) {
        setUser(data.user as AuthUser);
        setStatus('authenticated');
      } else {
        setUser(null);
        setStatus('anonymous');
      }
    } catch {
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await authApi.me();
        if (!active) return;
        if (data.user && (data.authenticated !== false)) {
          setUser(data.user as AuthUser);
          setStatus('authenticated');
        } else {
          setUser(null);
          setStatus('anonymous');
        }
      } catch {
        if (!active) return;
        setUser(null);
        setStatus('anonymous');
      }
    })();
    return () => { active = false; };
  }, []);

  // When any API call reports an expired/invalid session, drop to anonymous so
  // RequireAuth can redirect to the login screen instead of firing more 401s.
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setStatus('anonymous');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const login = useCallback(
    async (email: string, password: string, type: 'staff' | 'student') => {
      await authApi.login(email, password, type);
      await refresh();
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, logout, refresh }),
    [user, status, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
