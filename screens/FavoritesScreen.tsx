import React from "react";
import { SafeAreaView, View, Text, FlatList, StyleSheet } from "react-native";
import { useFavorites } from "../context/FavoritesContext";
import ProductCard from "../components/productCards";

export default function FavoritesScreen() {
  const { favorites } = useFavorites();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>♥ Favorites</Text>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.empty}><Text>Tidak ada favorite. Tambah dari Home.</Text></View>
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} containerWidth={350} />} // single column (fixed width inside card)
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700" },
  list: { padding: 16 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
});
