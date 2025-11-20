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
  checkToken: () => Promise<void>; // ✅ DITAMBAHKAN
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
      
      console.log('🔐 Token check:', { 
        hasToken: !!token, 
        expiredAt 
      });

      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        return false;
      }

      // Check token expiry (uncomment jika perlu)
      /*
      if (expiredAt && Date.now() > parseInt(expiredAt)) {
        console.log('❌ Token expired, logging out...');
        await logout();
        return false;
      }
      */

      const userData = await StorageHelper.getUserData();
      console.log('🔐 User data from storage:', userData);

      if (userData && userData.id && userData.name) {
        setIsAuthenticated(true);
        setUser(userData);
        console.log('✅ Token valid, user authenticated:', userData.name);
        return true;
      } else {
        console.log('❌ Invalid user data in storage');
        await logout();
        return false;
      }

    } catch (error) {
      console.error('❌ Error checking token validity:', error);
      await logout();
      return false;
    }
  };

  // ✅ DITAMBAHKAN: Fungsi checkToken untuk ProtectedRoute
  const checkToken = async (): Promise<void> => {
    await checkTokenValidity();
  };

  const login = async (token: string, userData: User): Promise<boolean> => {
    try {
      if (!userData || !userData.id || !userData.name) {
        console.error('❌ Invalid user data provided to login:', userData);
        return false;
      }
      
      const expiredAt = Date.now() + (60 * 60 * 1000); // 1 hour
      
      console.log('🔐 Login attempt:', { 
        user: userData.name,
        expiredAt: new Date(expiredAt) 
      });

      const tokenSuccess = await StorageHelper.saveAuthToken(token);
      const expirySuccess = await StorageHelper.saveTokenExpiry(expiredAt.toString());
      const userSuccess = await StorageHelper.saveUserData(userData);
      
      if (tokenSuccess && expirySuccess && userSuccess) {
        setIsAuthenticated(true);
        setUser(userData);
        console.log('✅ Login successful, user:', userData.name);
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('❌ Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await StorageHelper.clearAllData();
      setIsAuthenticated(false);
      setUser(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user,
      login, 
      logout,
      checkTokenValidity,
      checkToken // ✅ DITAMBAHKAN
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