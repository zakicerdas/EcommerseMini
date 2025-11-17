import React, { useMemo, useState, useEffect } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  StyleSheet, 
  useWindowDimensions,
  TouchableOpacity,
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
      StorageHelper.saveProductsCache(apiProducts.products, category);
    }
  }, [apiProducts, category, usingCache]);

  const checkProductsCache = async () => {
    const cached = await StorageHelper.getProductsCache(category);
    if (cached) {
      setCachedProducts(cached);
      setUsingCache(true);
    } else {
      setCachedProducts(null);
      setUsingCache(false);
    }
  };

  const displayProducts = usingCache ? cachedProducts : (apiProducts?.products ?? []);
  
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
    await StorageHelper.getProductsCache(category); 
    setUsingCache(false);
    setRetryCount(0);
    retry();
  };

  if (!netInfo.isConnected || !netInfo.isInternetReachable) {
    const hasCache = cachedProducts && cachedProducts.length > 0;
    
    return (
      <View style={styles.center}>
        <Text style={styles.offlineEmoji}>📶</Text>
        <Text style={styles.offlineTitle}>Anda sedang Offline</Text>
        
        {hasCache ? (
          <>
            <Text style={styles.offlineText}>
              Menampilkan {cachedProducts.length} produk dari cache
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={forceRefresh}>
              <Text style={styles.retryButtonText}>Coba Refresh</Text>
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
                    onPress={() => navigation.navigate("ProductDetail", { product: item })}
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
              Tidak dapat memuat produk. Cek koneksi internet Anda.
            </Text>
            <Text style={styles.connectionText}>
              Status: {netInfo.type} | {netInfo.isInternetReachable ? 'Reachable' : 'Unreachable'}
            </Text>
          </>
        )}
      </View>
    );
  }

  if (loading && !usingCache) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={styles.loadingText}>
          {usingCache ? "Memuat dari cache..." : "Memuat produk..."}
        </Text>
        {retryCount > 0 && (
          <Text style={styles.retryText}>
            Mencoba ulang... ({retryCount}/3)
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
        <Text style={styles.errorTitle}>Gagal Memuat Produk</Text>
        <Text style={styles.errorText}>{String(error)}</Text>
        
        {hasCache ? (
          <>
            <Text style={styles.cacheAvailableText}>
              📦 Menampilkan {cachedProducts.length} produk dari cache
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={forceRefresh}>
              <Text style={styles.retryButtonText}>Coba Muat Data Baru</Text>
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
                    onPress={() => navigation.navigate("ProductDetail", { product: item })}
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
                  Coba Lagi ({retryCount + 1}/3)
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.maxRetryContainer}>
                <Text style={styles.maxRetryText}>
                  Sudah mencoba 3 kali. Coba lagi nanti.
                </Text>
                <TouchableOpacity 
                  style={styles.retryButton} 
                  onPress={() => setRetryCount(0)}
                >
                  <Text style={styles.retryButtonText}>Coba Sekarang</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    );
  }

  return (
    <ErrorBoundary
      fallback={
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Error di {category} category</Text>
          <Text style={styles.errorText}>
            Terjadi masalah tak terduga. Coba buka kategori lain.
          </Text>
        </View>
      }
    >
      <View style={styles.container}>
        {usingCache && (
          <View style={styles.cacheBanner}>
            <Text style={styles.cacheText}>
              📦 Menampilkan {displayProducts.length} produk dari cache
            </Text>
            <TouchableOpacity onPress={forceRefresh}>
              <Text style={styles.refreshLink}>Muat data terbaru</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={[
          styles.connectionBanner,
          { backgroundColor: netInfo.type === 'wifi' ? '#e8f4fd' : '#fff3cd' }
        ]}>
          <Text style={styles.connectionInfo}>
            📶 {netInfo.type} | {displayProducts.length} produk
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
              onPress={() => navigation.navigate("ProductDetail", { product: item })}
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
          getItemLayout={(_, index) => {
            const row = Math.floor(index / numColumns);
            return { length: ITEM_HEIGHT, offset: ITEM_HEIGHT * row, index };
          }}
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
    color: "red", 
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