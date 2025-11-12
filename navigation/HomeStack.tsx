import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/home/HomeScreen";
import ProductDetail from "../screens/home/ProductDetail";


export type HomeStackParamList = {
  HomeMain: undefined;
  ProductDetail: { product: import("../types/products").Product };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetail}
        options={{
          headerShown: true,
          title: "Product Detail",
        }}
      />
    </Stack.Navigator>
  );
}
