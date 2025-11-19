import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

export class StorageHelper {
  static saveAuthToken = async (token: string): Promise<boolean> => {
    try {
      await Keychain.setGenericPassword(
        'user',
        token,
        { service: 'com.ecom:auth' }
      );
      console.log('✅ Token saved securely');
      return true;
    } catch (error) {
      console.error('❌ Failed to save token:', error);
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
      console.error('❌ Failed to get token:', error);
      return null;
    }
  };

  static removeAuthToken = async (): Promise<boolean> => {
    try {
      await Keychain.resetGenericPassword({
        service: 'com.ecom:auth'
      });
      console.log('✅ Token removed');
      return true;
    } catch (error) {
      console.error('❌ Failed to remove token:', error);
      return false;
    }
  };

  static saveCart = async (cartItems: any[]): Promise<void> => {
    try {
      await AsyncStorage.setItem('@app:cart', JSON.stringify(cartItems));
      console.log('✅ Cart saved:', cartItems.length, 'items');
    } catch (error) {
      console.error('❌ Failed to save cart:', error);
    }
  };

  static getCart = async (): Promise<any[]> => {
    try {
      const cartString = await AsyncStorage.getItem('@app:cart');
      return cartString ? JSON.parse(cartString) : [];
    } catch (error) {
      console.error('❌ Failed to get cart:', error);
      return [];
    }
  };
  static saveProductsCache = async (products: any[], category: string = 'all'): Promise<void> => {
    try {
      const cacheData = {
        data: products,
        timestamp: Date.now(),
        category
      };
      await AsyncStorage.setItem(`@cache:products_${category}`, JSON.stringify(cacheData));
      console.log(`✅ Products cache saved for ${category}`);
    } catch (error) {
      console.error('❌ Failed to save products cache:', error);
    }
  };

  static getProductsCache = async (category: string = 'all'): Promise<any[] | null> => {
    try {
      const TTL = 30 * 60 * 1000; 
      const cacheString = await AsyncStorage.getItem(`@cache:products_${category}`);
      
      if (!cacheString) return null;
      
      const cacheData = JSON.parse(cacheString);

      if (Date.now() - cacheData.timestamp < TTL) {
        console.log(`✅ Using cached products for ${category}`);
        return cacheData.data;
      } else {
        await AsyncStorage.removeItem(`@cache:products_${category}`);
        return null;
      }
    } catch (error) {
      console.error('❌ Failed to get products cache:', error);
      return null;
    }
  };
  static saveUserSettings = async (settings: any): Promise<void> => {
    try {
      await AsyncStorage.setItem('@app:user_settings', JSON.stringify(settings));
      console.log('✅ User settings saved');
    } catch (error) {
      console.error('❌ Failed to save user settings:', error);
    }
  };

  static getUserSettings = async (): Promise<any> => {
    try {
      const settingsString = await AsyncStorage.getItem('@app:user_settings');
      return settingsString ? JSON.parse(settingsString) : null;
    } catch (error) {
      console.error('❌ Failed to get user settings:', error);
      return null;
    }
  };

  // =============================================
  // 🧹 CLEANUP & MAINTENANCE
  // =============================================

  // 🗑️ HAPUS SEMUA DATA (Logout)
  static clearAllData = async (): Promise<void> => {
    try {
      // Hapus dari Keychain
      await Keychain.resetGenericPassword({ service: 'com.ecom:auth' });
      
      // Hapus dari AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => 
        key.startsWith('@app:') || key.startsWith('@cache:products_')
      );
      
      if (appKeys.length > 0) {
        await AsyncStorage.multiRemove(appKeys);
      }
      
      console.log('✅ All data cleared');
    } catch (error) {
      console.error('❌ Failed to clear data:', error);
    }
  };
  static getStorageInfo = async (): Promise<{
    cartItems: number;
    hasAuth: boolean;
    cacheCount: number;
  }> => {
    try {
      const [cart, auth, allKeys] = await Promise.all([
        this.getCart(),
        this.getAuthToken(),
        AsyncStorage.getAllKeys()
      ]);
      
      const cacheKeys = allKeys.filter(key => key.startsWith('@cache:products_'));
      
      return {
        cartItems: cart.length,
        hasAuth: !!auth,
        cacheCount: cacheKeys.length
      };
    } catch (error) {
      console.error('❌ Failed to get storage info:', error);
      return {
        cartItems: 0,
        hasAuth: false,
        cacheCount: 0
      };
    }
  };
}