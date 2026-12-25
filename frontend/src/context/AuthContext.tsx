import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, clearStoredAuth } from '../lib/api';
import type { AuthResponse, User } from '../types';

const TOKEN_KEY = 'daylog_token';
const USER_KEY = 'daylog_user';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, pwd: string) => Promise<void>;
  register: (uname: string, email: string, pwd: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readInitialAuth(): { token: string | null; user: User | null } {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return { token: null, user: null };
  try {
    return { token, user: JSON.parse(rawUser) as User };
  } catch {
    clearStoredAuth();
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readInitialAuth();
  const [token, setToken] = useState<string | null>(initial.token);
  const [user, setUser] = useState<User | null>(initial.user);

  const persist = (auth: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, auth.token);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
  };

  const logout = () => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('daylog:unauthorized', onUnauthorized);
    return () => window.removeEventListener('daylog:unauthorized', onUnauthorized);
  }, []);

  const login = async (email: string, pwd: string) => {
    const res = await api.login({ email, pwd });
    persist(res);
  };

  const register = async (uname: string, email: string, pwd: string) => {
    const res = await api.register({ uname, email, pwd });
    persist(res);
  };

  const loginWithGoogle = async (idToken: string) => {
    const res = await api.googleAuth(idToken);
    persist(res);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
