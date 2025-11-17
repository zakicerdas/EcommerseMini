
import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageHelper {

  static saveAuthToken = async (token: string) => {
    try {
      await AsyncStorage.setItem('@app:auth_token', token);
      console.log('✅ Token saved');
    } catch (error) {
      console.error('❌ Failed to save token:', error);
    }
  };

  static getAuthToken = async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem('@app:auth_token');
    } catch (error) {
      console.error('❌ Failed to get token:', error);
      return null;
    }
  };

  static removeAuthToken = async () => {
    try {
      await AsyncStorage.removeItem('@app:auth_token');
      console.log('✅ Token removed');
    } catch (error) {
      console.error('❌ Failed to remove token:', error);
    }
  };

  // 💾 SIMPAN CART KE STORAGE
  static saveCart = async (cartItems: any[]) => {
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


  static saveProductsCache = async (products: any[], category: string = 'all') => {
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

  static clearAllData = async () => {
    try {
      const keys = ['@app:auth_token', '@app:cart', '@app:user_settings'];
      const allKeys = await AsyncStorage.getAllKeys();
      const cacheKeys = allKeys.filter(key => key.startsWith('@cache:products_'));
      
      await AsyncStorage.multiRemove([...keys, ...cacheKeys]);
      console.log('✅ All app data cleared');
    } catch (error) {
      console.error('❌ Failed to clear data:', error);
    }
  };
}