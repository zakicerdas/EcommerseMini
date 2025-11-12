import React from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { Product } from "../../types/products";
import { useFavorites } from "../../context/FavoritesContext";
import { formatPriceUSD } from "../../utils/format";
import { HomeStackParamList } from "../../navigation/HomeStack";

type ProductDetailRouteProp = RouteProp<HomeStackParamList, "ProductDetail">;

export default function ProductDetail() {
  const route = useRoute<ProductDetailRouteProp>();
  const { product } = route.params;

  const { toggleFavorite, isFavorite } = useFavorites();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
        source={{ uri: product.image }}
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
  },
  favBtn: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  favText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
