import React, { createContext, useState, useContext, useEffect } from 'react';
import { StorageHelper } from '../utils/storageHelper';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthToken();
  }, []);

  const checkAuthToken = async () => {
    const token = await StorageHelper.getAuthToken();
    if (token) {
      setIsAuthenticated(true);
      console.log('✅ Auto-login with stored token');
    }
  };

  const login = async (token: string) => {
    await StorageHelper.saveAuthToken(token);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await StorageHelper.clearAllData();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};