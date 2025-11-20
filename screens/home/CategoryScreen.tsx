import React, { useMemo, useState, useEffect } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  StyleSheet, 
  useWindowDimensions,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import ProductCard from "../../components/productCards";
import { useFetch } from "../../hooks/useFetch";
import { PRODUCTS_URL } from "../../api/endpoint";
import { useNavigation } from "@react-navigation/native";
import type { HomeStackParamList } from "../../navigation/HomeStack";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNetInfo } from "../../hooks/useNetInfo"; 
import ErrorBoundary from "../../components/ErrorBoundary"; 
import { StorageHelper } from "../../utils/storageHelper";

type NavProp = NativeStackNavigationProp<HomeStackParamList, "HomeMain">;

export default function CategoryScreen({ route }: { route: any }) {
  const category = route?.params?.category ?? "all";
  const [retryCount, setRetryCount] = useState(0);
  const [cachedProducts, setCachedProducts] = useState<any[] | null>(null);
  const [usingCache, setUsingCache] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const url = useMemo(() => {
    if (!category || category === "all") return PRODUCTS_URL;
    return `${PRODUCTS_URL}/category/${encodeURIComponent(category)}`;
  }, [category]);

  const { data: apiProducts, loading, error, retry } = useFetch<any>(url);
  
  const netInfo = useNetInfo();
  
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NavProp>();

  useEffect(() => {
    checkProductsCache();
  }, [category]);

  useEffect(() => {
    if (apiProducts?.products && !usingCache) {
      StorageHelper.saveProductCache(apiProducts.products, category);
    }
  }, [apiProducts, category, usingCache]);

  const checkProductsCache = async () => {
    try {
      const cached = await StorageHelper.getProductCache(category);
      if (cached && cached.length > 0) {
        setCachedProducts(cached);
        setUsingCache(true);
      } else {
        setCachedProducts(null);
        setUsingCache(false);
      }
    } catch (error) {
      console.error('Error checking cache:', error);
      setCachedProducts(null);
      setUsingCache(false);
    }
  };

  const displayProducts = useMemo(() => {
    if (usingCache && cachedProducts) {
      return cachedProducts;
    }
    
    if (apiProducts) {
      if (Array.isArray(apiProducts)) {
        return apiProducts;
      } else if (apiProducts.products && Array.isArray(apiProducts.products)) {
        return apiProducts.products;
      }
    }
    
    return [];
  }, [usingCache, cachedProducts, apiProducts]);

  const numColumns = useMemo(() => {
    if (width >= 1000) return 3;
    if (width >= 700) return 2;
    return 1;
  }, [width]);

  const horizontalPadding = 16;
  const gap = 12;
  const itemWidth = useMemo(() => {
    const totalGaps = gap * (numColumns - 1);
    const totalHorizontal = horizontalPadding * 2;
    return Math.floor((width - totalHorizontal - totalGaps) / numColumns);
  }, [width, numColumns]);

  const ITEM_HEIGHT = Math.round(itemWidth * 0.9) + 24;

  const handleRetry = () => {
    if (retryCount < 3) {
      const delay = Math.pow(2, retryCount) * 1000;
      setRetryCount(prev => prev + 1);
      setTimeout(() => {
        retry(); 
      }, delay);
    }
  };

  const forceRefresh = async () => {
    try {
      await StorageHelper.getProductCache(category);
      setUsingCache(false);
      setRetryCount(0);
      retry();
    } catch (error) {
      console.error('Error force refreshing:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await forceRefresh();
    setRefreshing(false);
  };

  const handleProductPress = (product: any) => {
    navigation.navigate("ProductDetail", { 
      product: product,
      id: product.id 
    });
  };

  if (!netInfo.isConnected || !netInfo.isInternetReachable) {
    const hasCache = cachedProducts && cachedProducts.length > 0;
    
    return (
      <View style={styles.center}>
        <Text style={styles.offlineEmoji}>📶</Text>
        <Text style={styles.offlineTitle}>You're Offline</Text>
        
        {hasCache ? (
          <>
            <Text style={styles.offlineText}>
              Showing {cachedProducts.length} products from cache
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={forceRefresh}>
              <Text style={styles.retryButtonText}>Try Refresh</Text>
            </TouchableOpacity>

            <View style={styles.offlineProductList}>
              <FlatList
                contentContainerStyle={{ 
                  paddingHorizontal: horizontalPadding, 
                  paddingTop: 12, 
                  paddingBottom: 32 
                }}
                data={cachedProducts}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <ProductCard
                    product={item}
                    containerWidth={itemWidth}
                    onPress={() => handleProductPress(item)}
                  />
                )}
                numColumns={numColumns}
                key={numColumns}
                columnWrapperStyle={numColumns > 1 ? { 
                  justifyContent: "space-between", 
                  marginBottom: gap 
                } : undefined}
              />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.offlineText}>
              Cannot load products. Check your internet connection.
            </Text>
            <Text style={styles.connectionText}>
              Status: {netInfo.type} | {netInfo.isInternetReachable ? 'Reachable' : 'Unreachable'}
            </Text>
          </>
        )}
      </View>
    );
  }

  if (loading && !usingCache && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={styles.loadingText}>
          {usingCache ? "Loading from cache..." : "Loading products..."}
        </Text>
        {retryCount > 0 && (
          <Text style={styles.retryText}>
            Retrying... ({retryCount}/3)
          </Text>
        )}
      </View>
    );
  }

  if (error && !usingCache) {
    const hasCache = cachedProducts && cachedProducts.length > 0;
    
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>😢</Text>
        <Text style={styles.errorTitle}>Failed to Load Products</Text>
        <Text style={styles.errorText}>{String(error)}</Text>
        
        {hasCache ? (
          <>
            <Text style={styles.cacheAvailableText}>
              📦 Showing {cachedProducts.length} products from cache
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={forceRefresh}>
              <Text style={styles.retryButtonText}>Try Load New Data</Text>
            </TouchableOpacity>
            
            <View style={styles.offlineProductList}>
              <FlatList
                contentContainerStyle={{ 
                  paddingHorizontal: horizontalPadding, 
                  paddingTop: 12, 
                  paddingBottom: 32 
                }}
                data={cachedProducts}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <ProductCard
                    product={item}
                    containerWidth={itemWidth}
                    onPress={() => handleProductPress(item)}
                  />
                )}
                numColumns={numColumns}
                key={numColumns}
                columnWrapperStyle={numColumns > 1 ? { 
                  justifyContent: "space-between", 
                  marginBottom: gap 
                } : undefined}
              />
            </View>
          </>
        ) : (
          <>
            {retryCount < 3 ? (
              <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                <Text style={styles.retryButtonText}>
                  Try Again ({retryCount + 1}/3)
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.maxRetryContainer}>
                <Text style={styles.maxRetryText}>
                  Already tried 3 times. Please try again later.
                </Text>
                <TouchableOpacity 
                  style={styles.retryButton} 
                  onPress={() => setRetryCount(0)}
                >
                  <Text style={styles.retryButtonText}>Try Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    );
  }

  if (displayProducts.length === 0 && !loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>📦</Text>
        <Text style={styles.errorTitle}>No Products Found</Text>
        <Text style={styles.errorText}>
          {category === "all" 
            ? "No products available at the moment." 
            : `No products found in ${category} category.`
          }
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={forceRefresh}>
          <Text style={styles.retryButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ErrorBoundary
      fallback={
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Error in {category} category</Text>
          <Text style={styles.errorText}>
            An unexpected problem occurred. Try opening another category.
          </Text>
        </View>
      }
    >
      <View style={styles.container}>
        {usingCache && (
          <View style={styles.cacheBanner}>
            <Text style={styles.cacheText}>
              📦 Showing {displayProducts.length} products from cache
            </Text>
            <TouchableOpacity onPress={forceRefresh}>
              <Text style={styles.refreshLink}>Load latest data</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={[
          styles.connectionBanner,
          { backgroundColor: netInfo.type === 'wifi' ? '#e8f4fd' : '#fff3cd' }
        ]}>
          <Text style={styles.connectionInfo}>
            📶 {netInfo.type} | {displayProducts.length} products
            {usingCache && ' • 📦 Cache'}
            {retryCount > 0 && ` • Retry: ${retryCount}`}
          </Text>
        </View>

        <FlatList
          contentContainerStyle={{ 
            paddingHorizontal: horizontalPadding, 
            paddingTop: 12, 
            paddingBottom: 32 
          }}
          data={displayProducts}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              containerWidth={itemWidth}
              onPress={() => handleProductPress(item)}
            />
          )}
          numColumns={numColumns}
          key={numColumns}
          columnWrapperStyle={numColumns > 1 ? { 
            justifyContent: "space-between", 
            marginBottom: gap 
          } : undefined}
          initialNumToRender={8}
          maxToRenderPerBatch={12}
          windowSize={11}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#1E90FF']}
              tintColor="#1E90FF"
            />
          }
          getItemLayout={(_, index) => {
            const row = Math.floor(index / numColumns);
            return { length: ITEM_HEIGHT, offset: ITEM_HEIGHT * row, index };
          }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text>No products available</Text>
            </View>
          }
        />
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
  },
  center: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center",
    padding: 20 
  },
  offlineProductList: {
    flex: 1,
    width: '100%',
    marginTop: 20
  },
  offlineEmoji: {
    fontSize: 50,
    marginBottom: 15
  },
  offlineTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 10,
    textAlign: 'center'
  },
  offlineText: {
    color: "#666",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 10
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14
  },
  retryText: {
    marginTop: 5,
    color: '#1E90FF',
    fontSize: 12
  },
  errorEmoji: {
    fontSize: 50,
    marginBottom: 15
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 10,
    textAlign: 'center'
  },
  errorText: { 
    color: "#666", 
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20
  },
  cacheAvailableText: {
    color: '#2e7d32',
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 15,
    fontWeight: '500'
  },
  connectionText: {
    color: "#666",
    textAlign: "center",
    fontSize: 12,
    marginTop: 10
  },
  retryButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 15
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14
  },
  maxRetryContainer: {
    alignItems: 'center'
  },
  maxRetryText: {
    color: '#666',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center'
  },
  connectionBanner: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#d0e8ff'
  },
  connectionInfo: {
    color: '#1E90FF',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500'
  },
  cacheBanner: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#c8e6c9'
  },
  cacheText: {
    color: '#2e7d32',
    fontSize: 14,
  },
  refreshLink: {
    color: '#1E90FF',
    fontWeight: '600',
    fontSize: 14
  },
});