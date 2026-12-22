import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadAdminAuth, saveAdminAuth } from '../lib/storage';

export const ADMIN_LOGIN = 'admin';
export const ADMIN_PASSWORD = 'admin123';

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (login: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => loadAdminAuth());

  const login = useCallback((loginValue: string, password: string) => {
    const ok = loginValue.trim() === ADMIN_LOGIN && password === ADMIN_PASSWORD;
    if (ok) {
      saveAdminAuth(true);
      setIsAuthenticated(true);
    }
    return ok;
  }, []);

  const logout = useCallback(() => {
    saveAdminAuth(false);
    setIsAuthenticated(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ isAuthenticated, login, logout }),
    [isAuthenticated, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
