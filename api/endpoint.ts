export const ENDPOINTS = {
  PRODUCTS: {
    BASE: '/products',
    CATEGORIES: '/products/categories',
    SEARCH: '/products/search',
    BY_CATEGORY: (category: string) => `/products/category/${category}`,
    BY_ID: (id: number) => `/products/${id}`
  },
  AUTH: {
    LOGIN: '/auth/login'
  },
  CARTS: {
    BASE: '/carts',
    USER: (userId: number) => `/carts/user/${userId}`
  }
};

export const PRODUCTS_URL = 'https://dummyjson.com/products';
export const PRODUCT_CATEGORIES_URL = 'https://dummyjson.com/products/categories';