import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { Product } from "../types/products";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="contain" />
      <View style={styles.body}>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>${product.price}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {product.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    flexDirection: "row",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  image: {
    width: 80,
    height: 80,
    marginRight: 12,
  },
  body: { flex: 1 },
  title: { fontWeight: "bold", fontSize: 14 },
  price: { color: "#1E90FF", fontWeight: "600", marginVertical: 4 },
  desc: { fontSize: 12, color: "#444" },
});
