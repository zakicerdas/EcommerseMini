import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { Product } from "../../types/products";
import { useFavorites } from "../../context/FavoritesContext";
import { useCart } from "../../context/CartContext";
import { formatPriceUSD } from "../../utils/format";
import { HomeStackParamList } from "../../navigation/HomeStack";
import { useFetch } from "../../hooks/useFetch";
import { PRODUCTS_URL } from "../../api/endpoint";
import { StorageHelper } from "../../utils/storageHelper";

type ProductDetailRouteProp = RouteProp<HomeStackParamList, "ProductDetail">;

export default function ProductDetail() {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation();
  
  const productFromNav = route.params?.product;
  const productIdFromDeepLink = route.params?.id;
  
  const [product, setProduct] = useState<Product | null>(productFromNav || null);
  const [usingCache, setUsingCache] = useState(false);
  const [cacheLoading, setCacheLoading] = useState(false);

  const checkProductCache = async (productId: number): Promise<Product | null> => {
    try {
      setCacheLoading(true);
      const cachedProduct = await StorageHelper.getProductCache(productId);
      
      if (cachedProduct) {
        console.log('✅ Using cached product data for ID:', productId);
        setUsingCache(true);
        return cachedProduct;
      }
    } catch (error) {
      console.error('Error checking product cache:', error);
    } finally {
      setCacheLoading(false);
    }
    return null;
  };

  const saveProductToCache = async (productData: Product) => {
    try {
      await StorageHelper.saveProductCache(productData.id, productData);
      console.log('✅ Product cached:', productData.id);
    } catch (error) {
      console.error('Error saving product cache:', error);
    }
  };

  const { data: fetchedProduct, loading, error } = useFetch<Product>(
    productIdFromDeepLink && !productFromNav ? `${PRODUCTS_URL}/${productIdFromDeepLink}` : ''
  );

  useEffect(() => {
    const loadProduct = async () => {
      // Jika ada product dari navigation, langsung pakai dan cache
      if (productFromNav) {
        setProduct(productFromNav);
        await saveProductToCache(productFromNav);
        return;
      }

      // Jika ada productId dari deep link
      if (productIdFromDeepLink) {
        console.log('🔍 Loading product ID:', productIdFromDeepLink);
        
        // ✅ Cek cache dulu sebelum fetch API
        const cachedProduct = await checkProductCache(productIdFromDeepLink);
        if (cachedProduct) {
          setProduct(cachedProduct);
          return;
        }

        if (fetchedProduct) {
          setProduct(fetchedProduct);
          await saveProductToCache(fetchedProduct);
        }
      }
    };

    loadProduct();
  }, [productFromNav, fetchedProduct, productIdFromDeepLink]);

  useEffect(() => {
    if (error && !product) {
      Alert.alert("Error", "Failed to load product details");
      navigation.goBack();
    }
  }, [error, product, navigation]);

  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
      Alert.alert("Success", "Product added to cart!");
    } else {
      Alert.alert("Error", "Product data not available");
    }
  };

  if ((loading || cacheLoading) && !product) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={styles.loadingText}>
          {cacheLoading ? "Checking cache..." : "Loading product details..."}
        </Text>
        {productIdFromDeepLink && (
          <Text style={styles.productIdText}>Product ID: {productIdFromDeepLink}</Text>
        )}
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>😢</Text>
        <Text style={styles.errorTitle}>Product Not Found</Text>
        <Text style={styles.errorText}>
          {productIdFromDeepLink 
            ? `Product with ID ${productIdFromDeepLink} not found` 
            : 'No product data available'
          }
        </Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>
          Source: {productFromNav ? 'Navigation' : 'Deep Link'} 
          {productIdFromDeepLink && ` | ID: ${productIdFromDeepLink}`}
          {usingCache && ' | 📦 Cached'}
        </Text>
      </View>

      <Image
        source={{ uri: product.images[0] }}
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.body}>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>{formatPriceUSD(product.price)}</Text>

        <Text style={styles.category}>
          Category: <Text style={{ fontWeight: "bold" }}>{product.category}</Text>
        </Text>

        <Text style={styles.description}>{product.description}</Text>

        {product.rating && (
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>
              Rating: ⭐ {product.rating.rate} ({product.rating.count} reviews)
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
        >
          <Text style={styles.addToCartText}>🛒 Add to Cart</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.favBtn,
            { backgroundColor: isFavorite(product.id) ? "#ff6b6b" : "#ccc" },
          ]}
          onPress={() => toggleFavorite(product)}
        >
          <Text style={styles.favText}>
            {isFavorite(product.id) ? "♥ Favorited" : "♡ Add to Favorites"}
          </Text>
        </TouchableOpacity>
        {usingCache && (
          <View style={styles.cacheInfo}>
            <Text style={styles.cacheInfoText}>
              📦 Loaded from cache (fast!)
            </Text>
            <Text style={styles.cacheSubText}>
              Data will refresh in 30 minutes
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  debugInfo: {
    backgroundColor: '#f0f8ff',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#1E90FF',
  },
  debugText: {
    fontSize: 12,
    color: '#1E90FF',
    fontStyle: 'italic',
  },
  image: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
  },
  body: {
    marginTop: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E90FF",
    marginVertical: 8,
  },
  category: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
    marginBottom: 16,
  },
  ratingContainer: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  ratingText: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '500',
  },
  addToCartButton: {
    backgroundColor: "#1E90FF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  addToCartText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  favBtn: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  favText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  productIdText: {
    marginTop: 5,
    color: '#1E90FF',
    fontSize: 14,
    fontWeight: '500',
  },
  errorEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    color: "red",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  cacheInfo: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  cacheInfoText: {
    color: '#2e7d32',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  cacheSubText: {
    color: '#2e7d32',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.8,
  },
});