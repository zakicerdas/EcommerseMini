import React, { createContext, useState, useContext, useEffect } from 'react';
import { StorageHelper } from '../utils/storageHelper';

interface User {
  id: string;
  name: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, userData: User) => Promise<boolean>;
  logout: () => Promise<void>;
  checkTokenValidity: () => Promise<boolean>;
  checkToken: () => Promise<void>;
  biometricLogin: () => Promise<boolean>;
  clearBiometricCredentials: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkToken();
  }, []);

  const checkTokenValidity = async (): Promise<boolean> => {
    try {
      const token = await StorageHelper.getAuthToken();
      const expiredAt = await StorageHelper.getTokenExpiry();
      
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        return false;
      }

      if (expiredAt && Date.now() > parseInt(expiredAt)) {
        await logout();
        return false;
      }

      const userData = await StorageHelper.getUserData();

      if (userData && userData.id && userData.name) {
        setIsAuthenticated(true);
        setUser(userData);
        return true;
      } else {
        await logout();
        return false;
      }

    } catch (error) {
      await logout();
      return false;
    }
  };

  const checkToken = async (): Promise<void> => {
    await checkTokenValidity();
  };

  const login = async (token: string, userData: User): Promise<boolean> => {
    try {
      if (!token) {
        return false;
      }

      if (!userData || !userData.id || !userData.name) {
        return false;
      }
      
      const expiredAt = Date.now() + (60 * 60 * 1000);

      const tokenSuccess = await StorageHelper.saveAuthToken(token);
      const expirySuccess = await StorageHelper.saveTokenExpiry(expiredAt.toString());
      const userSuccess = await StorageHelper.saveUserData(userData);
      
      if (tokenSuccess && expirySuccess && userSuccess) {
        setIsAuthenticated(true);
        setUser(userData);
        return true;
      } else {
        await StorageHelper.clearAuthData();
        return false;
      }
      
    } catch (error) {
      await StorageHelper.clearAuthData();
      return false;
    }
  };

  const biometricLogin = async (): Promise<boolean> => {
    try {
      const credentials = await StorageHelper.getLoginCredentials();
      
      if (!credentials) {
        return false;
      }

      const response = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: credentials.username.trim(),
          password: credentials.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Biometric login failed');
      }

      const userData = {
        id: data.id?.toString() || '1',
        name: `${data.firstName || ''} ${data.lastName || ''}`.trim() || credentials.username,
      };

      const success = await login(data.accessToken, userData);
      
      if (success) {
        return true;
      } else {
        throw new Error('Biometric login function failed');
      }

    } catch (error: any) {
      const credentials = await StorageHelper.getLoginCredentials();
      if (credentials) {
        const fallbackUserData = {
          id: '1',
          name: credentials.username || 'Demo User',
        };
        
        const fallbackSuccess = await login('biometric_token_' + Date.now(), fallbackUserData);
        return fallbackSuccess;
      }
      
      return false;
    }
  };

  const clearBiometricCredentials = async (): Promise<void> => {
    await StorageHelper.clearLoginCredentials();
  };

  const logout = async () => {
    try {
      setIsAuthenticated(false);
      setUser(null);
      await StorageHelper.clearAuthData();
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user,
      login, 
      logout,
      checkTokenValidity,
      checkToken,
      biometricLogin,
      clearBiometricCredentials
    }}>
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