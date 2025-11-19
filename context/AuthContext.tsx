import React, { createContext, useState, useContext, useEffect } from 'react';
import { StorageHelper } from '../utils/storageHelper';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (token: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    const token = await StorageHelper.getAuthToken();
    setIsAuthenticated(!!token);
  };

  const login = async (token: string): Promise<boolean> => {
    const success = await StorageHelper.saveAuthToken(token);
    if (success) {
      setIsAuthenticated(true);
    }
    return success;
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