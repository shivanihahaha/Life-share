import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiFetch, ApiError } from '@/lib/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ─── Types ────────────────────────────────────────────────────────────────────
interface User {
  id: string;
  email: string;
  name?: string | null;
  bloodType?: string | null;
  phone?: string | null;
  profilePhoto?: string | null;
  isAvailableToDonate?: boolean;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Session flag helpers ─────────────────────────────────────────────────────
// A lightweight boolean in localStorage that tells us "this browser had a session".
// We gate the /auth/refresh probe behind this — so fresh visitors NEVER trigger
// that endpoint and get a spurious 401 in the console.
const SESSION_FLAG = 'cc_has_session';
const markSession = () => localStorage.setItem(SESSION_FLAG, '1');
const clearSessionFlag = () => localStorage.removeItem(SESSION_FLAG);
const hadSession = () => localStorage.getItem(SESSION_FLAG) === '1';

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // ─── Clear session helper ──────────────────────────────────────────────────
  const clearSession = useCallback(() => {
    setUser(null);
    localStorage.removeItem('token');
    clearSessionFlag();
  }, []);

  // ─── Restore session on mount ─────────────────────────────────────────────
  // Strategy:
  //   1. Token in localStorage → verify with /auth/me (apiFetch handles 401→refresh).
  //   2. No token but hadSession flag → access token expired; probe /auth/refresh
  //      silently using the httpOnly cookie via plain fetch (no console.error).
  //   3. Fresh visitor (no token, no flag) → skip ALL network calls immediately.
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          const data = await apiFetch<{ user: User }>('/api/v1/auth/me');
          setUser(data.user);
        } catch (err) {
          const apiErr = err as ApiError;
          if (apiErr.status === 401) {
            clearSession();
          }
        } finally {
          setIsLoading(false);
        }
        return;
      }

      if (hadSession()) {
        // Probe the refresh endpoint silently — plain fetch so 401 is NOT a console error
        try {
          const res = await fetch(`${API_URL}/api/v1/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
          });
          if (res.ok) {
            const { token: newToken } = await res.json();
            localStorage.setItem('token', newToken);
            markSession();
            const meRes = await fetch(`${API_URL}/api/v1/auth/me`, {
              headers: { Authorization: `Bearer ${newToken}` },
              credentials: 'include',
            });
            if (meRes.ok) {
              const data = await meRes.json();
              setUser(data.user);
            }
          } else {
            // Refresh cookie expired — clear the flag so we don't retry next visit
            clearSessionFlag();
          }
        } catch {
          // Network error — treat as logged out
        }
      }

      // Case 3: fresh visitor — mark loading done immediately, no network calls
      setIsLoading(false);
    };

    restoreSession();
  }, [clearSession]);

  // ─── Register ──────────────────────────────────────────────────────────────
  const register = async (email: string, password: string, name?: string): Promise<boolean> => {
    try {
      const data = await apiFetch<{ token: string; user: User }>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });
      localStorage.setItem('token', data.token);
      markSession();
      setUser(data.user);
      toast({ title: 'Registration Successful', description: `Welcome${data.user.name ? `, ${data.user.name}` : ''}!` });
      return true;
    } catch (err) {
      const apiErr = err as ApiError;
      toast({ title: 'Registration Failed', description: apiErr.error || 'Something went wrong.', variant: 'destructive' });
      return false;
    }
  };

  // ─── Login ────────────────────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const data = await apiFetch<{ token: string; user: User }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', data.token);
      markSession();
      setUser(data.user);
      toast({ title: 'Login Successful', description: `Welcome back${data.user.name ? `, ${data.user.name}` : ''}!` });
      return true;
    } catch (err) {
      const apiErr = err as ApiError;
      toast({ title: 'Login Failed', description: apiErr.error || 'Invalid email or password.', variant: 'destructive' });
      return false;
    }
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = async (): Promise<void> => {
    clearSession(); // clears token + session flag immediately
    toast({ title: 'Logged Out', description: 'You have been logged out successfully.' });
    try {
      await fetch(`${API_URL}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Server logout is best-effort — local session already cleared
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
