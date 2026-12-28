/**
 * ============================================================================
 * FILE: client/src/context/AuthContext.jsx
 * PURPOSE: Global authentication state provider. Restores JWT session from
 *          localStorage on app boot and exposes login, register, and logout.
 * ============================================================================
 */

import { createContext, useContext, useState, useEffect } from 'react';
import {
  loginUser,
  registerCitizen,
  fetchCurrentUser,
} from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session if a valid JWT token exists in localStorage
  useEffect(() => {
    const token = localStorage.getItem('gramconnect_token');
    if (!token) {
      setLoading(false);
      return;
    }

    fetchCurrentUser()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('gramconnect_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    localStorage.setItem('gramconnect_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await registerCitizen(payload);
    localStorage.setItem('gramconnect_token', data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('gramconnect_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
