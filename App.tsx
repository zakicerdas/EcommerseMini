import React, { useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  ListRenderItemInfo,
} from "react-native";
import useFetch from "./hooks/useFetch";
import { Product } from "./types/products";
import ProductCard from "./components/productCards";

export default function App() {
  const { width } = useWindowDimensions();
  const { data, loading, error } = useFetch<Product[]>("https://fakestoreapi.com/products");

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
  function renderItem({ item }: ListRenderItemInfo<Product>) {
    return <ProductCard product={item} containerWidth={itemWidth} />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <Text style={styles.title}>🛒 FakeStore — Responsive</Text>
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1E90FF" />
          <Text>Memuat produk...</Text>
        </View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={{ color: "red" }}>Terjadi kesalahan: {error}</Text>
        </View>
      )}

      {data && (
        <FlatList
          key={numColumns}
          contentContainerStyle={[styles.list, { paddingHorizontal: horizontalPadding }]}
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? { justifyContent: "space-between", marginBottom: gap } : undefined}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={12}
          windowSize={11}
          getItemLayout={(_, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f3f6fa" },
  header: {
    paddingVertical: 14,
    backgroundColor: "#1E90FF",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#fff" },
  list: { paddingTop: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
