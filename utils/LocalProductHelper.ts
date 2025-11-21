import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LocalProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  rating?: {
    rate: number;
    count: number;
  };
  createdAt: string;
  isLocal: boolean;
}

export const LocalProductHelper = {
  generateProductId(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
  },


  async saveNewProduct(product: LocalProduct): Promise<void> {
    try {
      if (!product.id || !product.title || !product.price || !product.category) {
        throw new Error('Product data is incomplete');
      }

      const existingProducts = await this.getLocalProducts();
      
      if (existingProducts.some(p => p.id === product.id)) {
        throw new Error('Product with this ID already exists');
      }

      const updatedProducts = [...existingProducts, product];
      
      await AsyncStorage.setItem('@local_products', JSON.stringify(updatedProducts));
      
      console.log('✅ New product saved successfully:', {
        id: product.id,
        title: product.title,
        category: product.category,
        images: product.images.length
      });
    } catch (error) {
      console.error('❌ Error saving new product:', error);
      throw error;
    }
  },
  async getLocalProducts(): Promise<LocalProduct[]> {
    try {
      const localProducts = await AsyncStorage.getItem('@local_products');
      const products = localProducts ? JSON.parse(localProducts) : [];
      
      console.log(`✅ Loaded ${products.length} local products`);
      return products;
    } catch (error) {
      console.error('❌ Error getting local products:', error);
      return [];
    }
  },

  async getLocalProductsByCategory(category: string): Promise<LocalProduct[]> {
    try {
      const allLocalProducts = await this.getLocalProducts();
      
      if (category === 'all') {
        return allLocalProducts;
      }
      
      const filteredProducts = allLocalProducts.filter(product => 
        product.category?.toLowerCase() === category.toLowerCase()
      );
      
      console.log(`✅ Loaded ${filteredProducts.length} local products for category: ${category}`);
      return filteredProducts;
    } catch (error) {
      console.error('❌ Error getting local products by category:', error);
      return [];
    }
  },

  async updateLocalProduct(productId: number, updatedData: Partial<LocalProduct>): Promise<boolean> {
    try {
      const localProducts = await this.getLocalProducts();
      const productIndex = localProducts.findIndex(p => p.id === productId);
      
      if (productIndex === -1) {
        console.warn('⚠️ Product not found for update:', productId);
        return false;
      }
    
      localProducts[productIndex] = {
        ...localProducts[productIndex],
        ...updatedData
      };
      
      await AsyncStorage.setItem('@local_products', JSON.stringify(localProducts));
      
      console.log('✅ Product updated successfully:', productId);
      return true;
    } catch (error) {
      console.error('❌ Error updating local product:', error);
      return false;
    }
  },

  async deleteLocalProduct(productId: number): Promise<boolean> {
    try {
      const localProducts = await this.getLocalProducts();
      const productToDelete = localProducts.find(p => p.id === productId);
      
      if (!productToDelete) {
        console.warn('⚠️ Product not found for deletion:', productId);
        return false;
      }
      
      const updatedProducts = localProducts.filter(p => p.id !== productId);
      await AsyncStorage.setItem('@local_products', JSON.stringify(updatedProducts));
      
      console.log('✅ Product deleted successfully:', productId);
      return true;
    } catch (error) {
      console.error('❌ Error deleting local product:', error);
      return false;
    }
  },

  async clearLocalProducts(): Promise<void> {
    try {
      await AsyncStorage.removeItem('@local_products');
      console.log('✅ All local products cleared');
    } catch (error) {
      console.error('❌ Error clearing local products:', error);
      throw error;
    }
  },

  async getLocalProductById(productId: number): Promise<LocalProduct | null> {
    try {
      const localProducts = await this.getLocalProducts();
      const product = localProducts.find(p => p.id === productId);
      
      if (product) {
        console.log('✅ Found product in local storage:', productId);
        return product;
      }
      
      console.log('⚠️ Local product not found:', productId);
      return null;
    } catch (error) {
      console.error('❌ Error getting local product by ID:', error);
      return null;
    }
  },

  async getLocalProductsStats(): Promise<{
    totalLocalProducts: number;
    categories: string[];
    productsByCategory: { [category: string]: number };
  }> {
    try {
      const localProducts = await this.getLocalProducts();
      const categories = [...new Set(localProducts.map(p => p.category))];
      
      const productsByCategory: { [category: string]: number } = {};
      categories.forEach(category => {
        productsByCategory[category] = localProducts.filter(p => p.category === category).length;
      });
      
      return {
        totalLocalProducts: localProducts.length,
        categories,
        productsByCategory,
      };
    } catch (error) {
      console.error('❌ Error getting local products stats:', error);
      return {
        totalLocalProducts: 0,
        categories: [],
        productsByCategory: {},
      };
    }
  },


  validateProductData(product: Partial<LocalProduct>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!product.title || product.title.trim().length === 0) {
      errors.push('Product title is required');
    }

    if (!product.description || product.description.trim().length === 0) {
      errors.push('Product description is required');
    }

    if (!product.price || product.price <= 0) {
      errors.push('Product price must be greater than 0');
    }

    if (!product.category || product.category.trim().length === 0) {
      errors.push('Product category is required');
    }

    if (!product.images || product.images.length === 0) {
      errors.push('At least one product image is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  createProductObject(formData: {
    title: string;
    description: string;
    price: number;
    category: string;
    images: string[];
  }): LocalProduct {
    return {
      id: this.generateProductId(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: formData.price,
      category: formData.category.trim(),
      images: formData.images,
      rating: {
        rate: 0,
        count: 0
      },
      createdAt: new Date().toISOString(),
      isLocal: true
    };
  }
};

export default LocalProductHelper;