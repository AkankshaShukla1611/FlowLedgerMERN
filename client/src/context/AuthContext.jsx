import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import {
  clearStoredUser,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '../services/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((sessionUser, token) => {
    setToken(token);
    setStoredUser(sessionUser);
    setUser(sessionUser);
  }, []);

  const clearSession = useCallback(() => {
    clearToken();
    clearStoredUser();
    setUser(null);
  }, []);

  const bootstrapAuth = useCallback(async () => {
    const token = getToken();
    const storedUser = getStoredUser();

    if (!token || !storedUser) {
      clearSession();
      setLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      setUser(res.data.user);
      setStoredUser(res.data.user);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    bootstrapAuth();
  }, [bootstrapAuth]);

  const login = useCallback(async (credentials) => {
    const res = await api.login(credentials);
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  }, [persistSession]);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
