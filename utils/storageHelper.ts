import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

export class StorageHelper {

  static saveAuthToken = async (token: string): Promise<boolean> => {
    try {
      await Keychain.setGenericPassword('auth_token', token, { 
        service: 'com.ecom:auth' 
      });
      return true;
    } catch (error) {
      return false;
    }
  };

  static getAuthToken = async (): Promise<string | null> => {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: 'com.ecom:auth'
      });
      return credentials ? credentials.password : null;
    } catch (error) {
      return null;
    }
  };

  static saveUserData = async (userData: any): Promise<boolean> => {
    try {
      await AsyncStorage.setItem('@user_data', JSON.stringify(userData));
      return true;
    } catch (error) {
      return false;
    }
  };

  static getUserData = async (): Promise<any> => {
    try {
      const data = await AsyncStorage.getItem('@user_data');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  };

  static saveTokenExpiry = async (expiredAt: string): Promise<boolean> => {
    try {
      await AsyncStorage.setItem('@token_expiry', expiredAt);
      return true;
    } catch (error) {
      return false;
    }
  };

  static getTokenExpiry = async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem('@token_expiry');
    } catch (error) {
      return null;
    }
  };

  static saveCart = async (cartItems: any[]): Promise<boolean> => {
    try {
      await AsyncStorage.setItem('@cart', JSON.stringify(cartItems));
      return true;
    } catch (error) {
      return false;
    }
  };

  static getCart = async (): Promise<any[]> => {
    try {
      const data = await AsyncStorage.getItem('@cart');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  };

  static saveWishlist = async (productIds: number[]): Promise<boolean> => {
    try {
      await AsyncStorage.multiSet([
        ['@wishlist_items', JSON.stringify(productIds)],
        ['@wishlist_meta', JSON.stringify({
          count: productIds.length,
          updatedAt: Date.now()
        })]
      ]);
      return true;
    } catch (error) {
      return false;
    }
  };

  static getWishlist = async (): Promise<number[]> => {
    try {
      const data = await AsyncStorage.getItem('@wishlist_items');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  };

  static saveProductCache = async (productId: number, productData: any): Promise<boolean> => {
    try {
      const cacheData = {
        value: productData,
        timestamp: Date.now(),
        ttl: 30 * 60 * 1000 
      };
      await AsyncStorage.setItem(`@product_${productId}`, JSON.stringify(cacheData));
      return true;
    } catch (error) {
      return false;
    }
  };

  static getProductCache = async (productId: number): Promise<any> => {
    try {
      const data = await AsyncStorage.getItem(`@product_${productId}`);
      if (!data) return null;

      const cache = JSON.parse(data);
      const isExpired = Date.now() - cache.timestamp > cache.ttl;
      
      if (isExpired) {
        await AsyncStorage.removeItem(`@product_${productId}`);
        return null;
      }

      return cache.value;
    } catch (error) {
      return null;
    }
  };

  static clearAuthData = async (): Promise<void> => {
    try {
      await Keychain.resetGenericPassword({ service: 'com.ecom:auth' });
      const keysToRemove = ['@user_data', '@token_expiry'];
      await AsyncStorage.multiRemove(keysToRemove);
    } catch (error) {
    }
  };

  static clearAllData = async (): Promise<void> => {
    try {
      await Keychain.resetGenericPassword({ service: 'com.ecom:auth' });
      await Keychain.resetGenericPassword({ service: 'com.ecom:credentials' });
  
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => key.startsWith('@'));
      
      if (appKeys.length > 0) {
        await AsyncStorage.multiRemove(appKeys);
      }
    } catch (error) {
    }
  };

  static getStorageInfo = async () => {
    try {
      const [token, user, cart, wishlist] = await Promise.all([
        this.getAuthToken(),
        this.getUserData(),
        this.getCart(),
        this.getWishlist()
      ]);

      return {
        hasToken: !!token,
        hasUser: !!user,
        cartItems: cart.length,
        wishlistItems: wishlist.length
      };
    } catch (error) {
      return { hasToken: false, hasUser: false, cartItems: 0, wishlistItems: 0 };
    }
  };

  static saveLoginCredentials = async (username: string, password: string): Promise<boolean> => {
    try {
      await Keychain.setGenericPassword(username, password, { 
        service: 'com.ecom:credentials'  
      });
      return true;
    } catch (error) {
      return false;
    }
  };

  static getLoginCredentials = async (): Promise<{username: string; password: string} | null> => {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: 'com.ecom:credentials'
      });
      
      if (credentials && credentials.username && credentials.password) {
        return {
          username: credentials.username,
          password: credentials.password
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  static clearLoginCredentials = async (): Promise<void> => {
    try {
      await Keychain.resetGenericPassword({ 
        service: 'com.ecom:credentials' 
      });
    } catch (error) {
    }
  };

  static hasBiometricCredentials = async (): Promise<boolean> => {
    try {
      const credentials = await this.getLoginCredentials();
      return !!credentials;
    } catch (error) {
      return false;
    }
  };
}