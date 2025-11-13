import React, { useMemo } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, useWindowDimensions } from "react-native";
import { Product } from "../../types/products";
import ProductCard from "../../components/productCards";
import { useFetch } from "../../hooks/useFetch";
import { PRODUCTS_URL } from "../../api/endpoint";
import { useNavigation } from "@react-navigation/native";
import type { HomeStackParamList } from "../../navigation/HomeStack";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNetInfo } from "../../hooks/useNetInfo"; 

type NavProp = NativeStackNavigationProp<HomeStackParamList, "HomeMain">;

export default function CategoryScreen({ route }: { route: any }) {
  const category = route?.params?.category ?? "all";

  const url = useMemo(() => {
    if (!category || category === "all") return PRODUCTS_URL;
    return `${PRODUCTS_URL}/category/${encodeURIComponent(category)}`;
  }, [category]);

  const { data: products, loading, error } = useFetch<any>(url);
  
  const netInfo = useNetInfo();
  
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NavProp>();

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

  if (!netInfo.isConnected || !netInfo.isInternetReachable) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Anda sedang Offline. Cek koneksi Anda.</Text>
        <Text style={styles.connectionText}>
          Status: {netInfo.type} | {netInfo.isInternetReachable ? 'Reachable' : 'Unreachable'}
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{String(error)}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.connectionBanner}>
        <Text style={styles.connectionInfo}>
          📶 {netInfo.type} | {products?.products?.length || 0} products
        </Text>
      </View>

      <FlatList
        contentContainerStyle={{ 
          paddingHorizontal: horizontalPadding, 
          paddingTop: 12, 
          paddingBottom: 32 
        }}
        data={products?.products ?? []} 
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
  errorText: { 
    color: "red", 
    textAlign: "center",
    fontSize: 16,
    marginBottom: 10
  },
  connectionText: {
    color: "#666",
    textAlign: "center",
    fontSize: 14,
    marginTop: 10
  },
  connectionBanner: {
    backgroundColor: '#e8f4fd',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#d0e8ff'
  },
  connectionInfo: {
    color: '#1E90FF',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500'
  }
});