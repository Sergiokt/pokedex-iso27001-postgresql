import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, UserProfile, CryptographyInfo, AuditLogItem } from '../services/api';

interface SecurityState {
  profile: UserProfile;
  cryptography: CryptographyInfo;
  recentActivity: AuditLogItem[];
}

interface AuthContextType {
  user: UserProfile | null;
  securityData: SecurityState | null;
  isLoading: boolean;
  login: (credentials: { usernameOrEmail: string; password: string }) => Promise<void>;
  register: (data: { username: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccountSecurity: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [securityData, setSecurityData] = useState<SecurityState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshAccountSecurity = async () => {
    try {
      const res = await api.getMe();
      if (res.success && res.data) {
        setUser(res.data.profile);
        setSecurityData(res.data);
      }
    } catch (err) {
      setUser(null);
      setSecurityData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshAccountSecurity();
  }, []);

  const login = async (credentials: { usernameOrEmail: string; password: string }) => {
    const res = await api.login(credentials);
    if (res.success) {
      await refreshAccountSecurity();
    }
  };

  const register = async (data: { username: string; email: string; password: string }) => {
    const res = await api.register(data);
    if (res.success) {
      await refreshAccountSecurity();
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setSecurityData(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        securityData,
        isLoading,
        login,
        register,
        logout,
        refreshAccountSecurity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
