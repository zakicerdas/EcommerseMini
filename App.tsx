import React from "react";
import { SafeAreaView, View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import useFetch from "./hooks/useFetch";
import { Product } from "./types/products";
import ProductCard from "./components/productCards";

export default function App(){
  const {data, loading, error} = useFetch<Product[]>("https://fakestoreapi.com/products");

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>FakeStore🛒</Text>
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
          contentContainerStyle={styles.list}
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f3f6fa" },
  header: {
    padding: 16,
    backgroundColor: "#1E90FF",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#fff" },
  list: { padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
  

