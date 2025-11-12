import React, { useMemo } from "react";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useFetch } from "../hooks/useFetch";
import CategoryScreen from "../screens/home/CategoryScreen";
import { ActivityIndicator, View, Text } from "react-native";
import { PRODUCT_CATEGORIES_URL } from "../api/endpoint";
import { useAuth } from "../context/AuthContext";

const Tab = createMaterialTopTabNavigator();

export default function TopTabs(){
  const { isAuthenticated } = useAuth();
  const { data: categories, loading, error } = useFetch<string[]>(PRODUCT_CATEGORIES_URL);

  console.log('Categories data:', categories);
  console.log('Is array?', Array.isArray(categories));

   if (!isAuthenticated) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Please login to access this content</Text>
      </View>
    );
  }
  

  const tabs = useMemo(() => {
    if (!categories || !Array.isArray(categories)) {
      return ["all"];
    }
    return ["all", ...categories];
  }, [categories]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  if (error) {
    return(
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 16 }}>
        <Text style={{ color: "red" }}>Gagal memuat kategori: {String(error)}</Text>
      </View>
    );
  }

  return (
    <Tab.Navigator
      initialRouteName="all"
      screenOptions={{
        tabBarScrollEnabled: true,
        tabBarIndicatorStyle: { backgroundColor: "#1E90FF" },
        tabBarActiveTintColor: "#1E90FF",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" },
        tabBarStyle: { backgroundColor: "#fff" },
      }}
    >
      {tabs.map((cat) => (
        <Tab.Screen
          key={cat}
          name={cat}
          component={CategoryScreen}
          initialParams={{ category: cat }}
          options={{ title: cat === "all" ? "All" : cat }}
        />
      ))}
    </Tab.Navigator>
  );
}