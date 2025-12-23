import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { auditLogsApi, authApi } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fallback demo users for local authentication if API fails
const DEMO_USERS: { username: string; password: string; user: User }[] = [
  {
    username: 'admin',
    password: 'admin123',
    user: {
      id: '1',
      username: 'admin',
      fullName: 'System Administrator',
      role: 'admin',
      email: 'admin@microfinance.com',
      phone: '9876543210',
      createdAt: new Date(),
    },
  },
  {
    username: 'staff1',
    password: 'staff123',
    user: {
      id: '2',
      username: 'staff1',
      fullName: 'Ravi Kumar',
      role: 'staff',
      email: 'ravi@microfinance.com',
      phone: '9876543211',
      createdAt: new Date(),
    },
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('microfinance_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('microfinance_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // Try backend authentication first
      const response = await authApi.login(username, password);
      if (response.data?.data) {
        const userData = response.data.data;
        const user: User = {
          id: userData.id,
          username: userData.username,
          fullName: userData.fullName,
          role: userData.role,
          email: userData.email,
          phone: userData.phone,
          createdAt: new Date(),
        };
        setUser(user);
        localStorage.setItem('microfinance_user', JSON.stringify(user));
        return true;
      }
    } catch (error: any) {
      console.log('Backend auth failed, trying demo users:', error.response?.status);
      
      // Fallback to demo users if backend fails
      const found = DEMO_USERS.find(
        (u) => u.username === username && u.password === password
      );

      if (found) {
        setUser(found.user);
        localStorage.setItem('microfinance_user', JSON.stringify(found.user));
        
        // Track login in audit log
        try {
          await auditLogsApi.trackLogin(found.user.id, found.user.fullName);
        } catch (err) {
          console.error('Failed to track login:', err);
        }
        
        return true;
      }
    }
    return false;
  };

  const logout = () => {
    // Track logout in audit log before clearing user
    if (user) {
      auditLogsApi.trackLogout(user.id, user.fullName).catch(error => {
        console.error('Failed to track logout:', error);
      });
    }
    
    setUser(null);
    localStorage.removeItem('microfinance_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
