import  { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import LocalProductHelper, { LocalProduct } from '../../utils/LocalProductHelper';
import ProductCard from '../../components/productCards';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavProp = NativeStackNavigationProp<HomeStackParamList, "ProductDetail">;

export default function MyProductsScreen() {
  const navigation = useNavigation<NavProp>();
  const { width } = useWindowDimensions();
  
  const [localProducts, setLocalProducts] = useState<LocalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const numColumns = width >= 1000 ? 3 : width >= 700 ? 2 : 1;
  const horizontalPadding = 16;
  const gap = 12;
  const itemWidth = Math.floor((width - horizontalPadding * 2 - gap * (numColumns - 1)) / numColumns);

  // Load local products
  const loadLocalProducts = async () => {
    try {
      const products = await LocalProductHelper.getLocalProducts();
      setLocalProducts(products);
    } catch (error) {
      console.error('Error loading local products:', error);
      Alert.alert('Error', 'Failed to load your products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLocalProducts();
    }, [])
  );

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadLocalProducts();
  };

  const handleProductPress = (product: LocalProduct) => {
    navigation.navigate("ProductDetail", { 
      product: product,
      id: product.id 
    });
  };
  const handleDeleteProduct = (productId: number, productTitle: string) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${productTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const success = await LocalProductHelper.deleteLocalProduct(productId);
              if (success) {
                loadLocalProducts(); 
              } else {
                Alert.alert('Error', 'Failed to delete product');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          }
        }
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={styles.loadingText}>Loading your products...</Text>
      </View>
    );
  }

  if (localProducts.length === 0 && !loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>📦</Text>
        <Text style={styles.emptyTitle}>No Products Yet</Text>
        <Text style={styles.emptyText}>
          You haven't added any products yet.
        </Text>
        <TouchableOpacity 
          style={styles.addFirstButton}
          onPress={() => navigation.navigate("AddProduct" as any)}
        >
          <Text style={styles.addFirstButtonText}>Add Your First Product</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Products ({localProducts.length})</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate("AddProduct" as any)}
        >
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={localProducts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.productItem}>
            <ProductCard
              product={item}
              containerWidth={itemWidth}
              onPress={() => handleProductPress(item)}
            />
            {/* Tombol Hapus */}
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteProduct(item.id, item.title)}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        numColumns={numColumns}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={numColumns > 1 ? { 
          justifyContent: "space-between", 
          marginBottom: gap 
        } : undefined}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#1E90FF']}
            tintColor="#1E90FF"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  productItem: {
    marginBottom: 8,
    position: 'relative',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 10,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  emptyEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyText: {
    color: "#666",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20,
  },
  addFirstButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});