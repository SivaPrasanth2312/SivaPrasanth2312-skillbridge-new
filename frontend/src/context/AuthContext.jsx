/**
 * AuthContext
 * Global authentication state management
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // initial auth check

  // ─── Restore session from localStorage ───────────────────────
  useEffect(() => {
    const token = localStorage.getItem('sb_token');
    const saved  = localStorage.getItem('sb_user');
    if (token && saved) {
      try { setUser(JSON.parse(saved)); } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  // ─── Register ─────────────────────────────────────────────────
  const register = useCallback(async (data) => {
    const res = await authAPI.register(data);
    localStorage.setItem('sb_token', res.token);
    localStorage.setItem('sb_user',  JSON.stringify(res.user));
    setUser(res.user);
    return res;
  }, []);

  // ─── Login ────────────────────────────────────────────────────
  const login = useCallback(async (data) => {
    const res = await authAPI.login(data);
    localStorage.setItem('sb_token', res.token);
    localStorage.setItem('sb_user',  JSON.stringify(res.user));
    setUser(res.user);
    return res;
  }, []);

  // ─── Logout ───────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('sb_token');
    localStorage.removeItem('sb_user');
    setUser(null);
  }, []);

  // ─── Refresh user from API ────────────────────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.getMe();
      localStorage.setItem('sb_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch { logout(); }
  }, [logout]);

  // ─── Update local user data ───────────────────────────────────
  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('sb_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, refreshUser, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
