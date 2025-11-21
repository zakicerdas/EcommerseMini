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
      console.error('Save token error:', error);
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
      console.error('Get token error:', error);
      return null;
    }
  };

  static saveUserData = async (userData: any): Promise<void> => {
    try {
      await AsyncStorage.setItem('@user_data', JSON.stringify(userData));
    } catch (error) {
      console.error('Save user error:', error);
    }
  };

  static getUserData = async (): Promise<any> => {
    try {
      const data = await AsyncStorage.getItem('@user_data');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  };

  static saveTokenExpiry = async (expiredAt: string): Promise<void> => {
    try {
      await AsyncStorage.setItem('@token_expiry', expiredAt);
    } catch (error) {
      console.error('Save expiry error:', error);
    }
  };

  static getTokenExpiry = async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem('@token_expiry');
    } catch (error) {
      console.error('Get expiry error:', error);
      return null;
    }
  };

  static saveCart = async (cartItems: any[]): Promise<void> => {
    try {
      await AsyncStorage.setItem('@cart', JSON.stringify(cartItems));
    } catch (error) {
      console.error('Save cart error:', error);
    }
  };

  static getCart = async (): Promise<any[]> => {
    try {
      const data = await AsyncStorage.getItem('@cart');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get cart error:', error);
      return [];
    }
  };

  
  static saveWishlist = async (productIds: number[]): Promise<void> => {
    try {
      await AsyncStorage.multiSet([
        ['@wishlist_items', JSON.stringify(productIds)],
        ['@wishlist_meta', JSON.stringify({
          count: productIds.length,
          updatedAt: Date.now()
        })]
      ]);
    } catch (error) {
      console.error('Save wishlist error:', error);
    }
  };

  static getWishlist = async (): Promise<number[]> => {
    try {
      const data = await AsyncStorage.getItem('@wishlist_items');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get wishlist error:', error);
      return [];
    }
  };

  static saveProductCache = async (productId: number, productData: any): Promise<void> => {
    try {
      const cacheData = {
        value: productData,
        timestamp: Date.now(),
        ttl: 30 * 60 * 1000 
      };
      await AsyncStorage.setItem(`@product_${productId}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Save cache error:', error);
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
      console.error('Get cache error:', error);
      return null;
    }
  };


  static clearAllData = async (): Promise<void> => {
    try {
      await Keychain.resetGenericPassword({ service: 'com.ecom:auth' });
    
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => key.startsWith('@'));
      
      if (appKeys.length > 0) {
        await AsyncStorage.multiRemove(appKeys);
      }
    } catch (error) {
      console.error('Clear data error:', error);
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
      console.error('Storage info error:', error);
      return { hasToken: false, hasUser: false, cartItems: 0, wishlistItems: 0 };
    }
  };

  
}
