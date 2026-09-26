import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginAs: (role: UserRole) => Promise<void>;
  logout: () => void;
  canEdit: boolean;
  canAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>({
    id: 'usr_admin_01',
    email: 'udhay4828@gmail.com',
    name: 'Special Agent Udhay',
    role: 'Admin',
    agency: 'Cyber Forensics & Financial Crimes Division',
    badgeNumber: 'CFD-8821',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loginAs = async (targetRole: UserRole) => {
    setIsLoading(true);
    try {
      let email = 'udhay4828@gmail.com';
      if (targetRole === 'Analyst') email = 'analyst@chaintrace.internal';
      if (targetRole === 'Viewer') email = 'auditor@compliance.gov';

      const res = await api.login(email);
      setUser(res.user);
    } catch {
      // Fallback
      if (targetRole === 'Admin') {
        setUser({
          id: 'usr_admin_01',
          email: 'udhay4828@gmail.com',
          name: 'Special Agent Udhay',
          role: 'Admin',
          agency: 'Cyber Forensics & Financial Crimes Division',
          badgeNumber: 'CFD-8821'
        });
      } else if (targetRole === 'Analyst') {
        setUser({
          id: 'usr_analyst_02',
          email: 'analyst@chaintrace.internal',
          name: 'Senior Analyst Maya Lin',
          role: 'Analyst',
          agency: 'Blockchain Intelligence Unit',
          badgeNumber: 'BIU-4409'
        });
      } else {
        setUser({
          id: 'usr_viewer_03',
          email: 'auditor@compliance.gov',
          name: 'Compliance Officer Davis',
          role: 'Viewer',
          agency: 'Financial Regulatory Authority',
          badgeNumber: 'FRA-1092'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    loginAs('Viewer');
  };

  const role = user?.role || 'Viewer';
  const canAdmin = role === 'Admin';
  const canEdit = role === 'Admin' || role === 'Analyst';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        isLoading,
        loginAs,
        logout,
        canEdit,
        canAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
