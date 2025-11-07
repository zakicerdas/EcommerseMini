import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Product } from "../types/products";

type Props = {
  product: Product;
  containerWidth: number;
};

function formatPrice(p: number) {
  return `$${p.toFixed(2)}`;
}

function ProductCardComp({ product, containerWidth }: Props) {
  const imageSize = Math.round(containerWidth * 0.28); 
  const cardPadding = Math.round(containerWidth * 0.04);
  const titleFont = Math.max(13, Math.round(containerWidth * 0.04));
  const priceFont = Math.max(12, Math.round(containerWidth * 0.035));
  const descFont = Math.max(11, Math.round(containerWidth * 0.032));

  return (
    <View style={[styles.wrapper, { width: containerWidth, padding: cardPadding }]}>
      <TouchableOpacity activeOpacity={0.85} style={styles.touchable}>
        <View style={styles.row}>
          <Image
            source={{ uri: product.image }}
            style={[styles.image, { width: imageSize, height: imageSize, borderRadius: 8 }]}
            resizeMode="contain"
          />
          <View style={[styles.body, { marginLeft: cardPadding }]}>
            <Text numberOfLines={2} style={[styles.title, { fontSize: titleFont }]}>
              {product.title}
            </Text>
            <Text style={[styles.price, { fontSize: priceFont }]}>{formatPrice(product.price)}</Text>
            <Text numberOfLines={2} style={[styles.desc, { fontSize: descFont }]}>
              {product.description}
            </Text>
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
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,

    elevation: 3,
    marginBottom: 8,
  },
  touchable: {
    borderRadius: 12,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    backgroundColor: "#f7f7f7",
  },
  body: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontWeight: "700",
    color: "#222",
  },
  price: {
    marginTop: 6,
    color: "#1E90FF",
    fontWeight: "700",
  },
  desc: {
    marginTop: 6,
    color: "#666",
  },
});

export default React.memo(ProductCardComp);
