import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Product } from "../types/products";
import { useFavorites } from "../context/FavoritesContext";
import { formatPriceUSD } from "../utils/format";

type Props = {
  product: Product;
  containerWidth: number;
  onPress?: () => void;
};

export default function ProductCard({ product, containerWidth, onPress }: Props) {
  const { toggleFavorite, isFavorite } = useFavorites();

  const imageSize = Math.round(containerWidth * 0.28);
  const padding = Math.round(containerWidth * 0.04);
  const titleFont = Math.max(13, Math.round(containerWidth * 0.04));

  return (
    <View style={[styles.wrapper, { width: containerWidth, padding }]}>
      <TouchableOpacity activeOpacity={0.9} style={styles.touchable} onPress={onPress}>
        <View style={styles.row}>
          <Image
            source={{ uri: product.images[0] }}
            style={[styles.image, { width: imageSize, height: imageSize, borderRadius: 8 }]}
            resizeMode="contain"
          />
          <View style={[styles.body, { marginLeft: padding }]}>
            <Text numberOfLines={2} style={[styles.title, { fontSize: titleFont }]}>
              {product.title}
            </Text>
            <Text style={styles.price}>{formatPriceUSD(product.price)}</Text>
            <Text numberOfLines={2} style={styles.desc}>
              {product.description}
            </Text>
            <View style={{ flexDirection: "row", marginTop: 8 }}>
              <TouchableOpacity onPress={() => toggleFavorite(product)} style={styles.favBtn}>
                <Text style={{ color: isFavorite(product.id) ? "#ff6b6b" : "#888" }}>
                  {isFavorite(product.id) ? "♥ Favorited" : "♡ Favorite"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  touchable: { borderRadius: 12, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center" },
  image: { backgroundColor: "#f7f7f7" },
  body: { flex: 1, justifyContent: "center" },
  title: { fontWeight: "700", color: "#222" },
  price: { marginTop: 6, color: "#1E90FF", fontWeight: "700" },
  desc: { marginTop: 6, color: "#666", fontSize: 12 },
  favBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
});
