import React, { createContext, useContext, useMemo, useState } from 'react';
import type { AuthUser, Permission, UserRole } from '@core/types';
import { hasPermission } from '@core/auth/permissions';
import { APP_CONFIG } from '@config/appConfig';

interface AuthContextValue {
  user: AuthUser;
  role: UserRole;
  isAdmin: boolean;
  allowRoleSwitch: boolean;
  can: (permission: Permission) => boolean;
  setRole: (nextRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Modular AuthContext designed for smooth future migration to Supabase Auth / Clerk / Firebase.
 * Currently runs in local Admin mode (default from VITE_DEFAULT_ROLE=admin), with an optional
 * Admin / Viewer preview toggle so you can verify what future logged-in viewers see.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem('aa_preview_role');
      if (APP_CONFIG.allowRoleSwitch && (saved === 'admin' || saved === 'viewer')) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return APP_CONFIG.defaultRole;
  });

  const setRole = (nextRole: UserRole) => {
    if (!APP_CONFIG.allowRoleSwitch) return;
    setRoleState(nextRole);
    try {
      localStorage.setItem('aa_preview_role', nextRole);
    } catch {
      // ignore
    }
  };

  const value = useMemo<AuthContextValue>(() => {
    const user: AuthUser = {
      id: role === 'admin' ? 'local-admin' : 'preview-viewer',
      name: role === 'admin' ? 'Studio Admin' : 'Fan Viewer',
      role,
      provider: APP_CONFIG.authProvider,
    };
    return {
      user,
      role,
      isAdmin: role === 'admin',
      allowRoleSwitch: APP_CONFIG.allowRoleSwitch,
      can: (perm: Permission) => hasPermission(role, perm),
      setRole,
    };
  }, [role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
