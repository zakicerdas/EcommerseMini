import "react-native-gesture-handler"; 
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import BottomTabs from "./navigation/BottomTabs";
import { FavoritesProvider } from "./context/FavoritesContext";

export default function App() {
  return (
    <FavoritesProvider>
      <NavigationContainer>
        <BottomTabs />
      </NavigationContainer>
    </FavoritesProvider>
  );
}
