import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import BottomTabs from "./BottomTabs";
import ProfileScreen from "../screens/drawer/ProfileScreen";
import CheckoutScreen from "../screens/drawer/CheckoutScreen";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Drawer = createDrawerNavigator();

function CustomDrawerContent({ navigation }: any) {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();

  const handleLogout = () => {
    logout();
    navigation.closeDrawer();
  };

  return (
    <View style={styles.drawerContainer}>
      <View style={styles.userSection}>
        <Text style={styles.userName}>Hello, {user?.name}!</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("Main")}
      >
        <Text style={styles.drawerText}>🏠 Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("Profile")}
      >
        <Text style={styles.drawerText}>👤 Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("Checkout")}
      >
        <View style={styles.cartItem}>
          <Text style={styles.drawerText}>🛒 Checkout</Text>
          {getTotalItems() > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{getTotalItems()}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

function HeaderRightWithCart() {
  const { getTotalItems } = useCart();
  
  return (
    <View style={styles.headerCart}>
      {getTotalItems() > 0 && (
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{getTotalItems()}</Text>
        </View>
      )}
    </View>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: true,
        drawerPosition: "right",
        headerStyle: {
          backgroundColor: "#1E90FF",
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Drawer.Screen 
        name="Main" 
        component={BottomTabs}
        options={{ 
          title: "Mini Store",
          headerRight: () => <HeaderRightWithCart />
        }}
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
      <Drawer.Screen 
        name="Checkout" 
        component={CheckoutScreen}
        options={{ title: "Checkout" }}
        
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  userSection: {
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 20,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  drawerItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  drawerText: {
    fontSize: 16,
    color: "#333",
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    backgroundColor: "red",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  logoutButton: {
    marginTop: "auto",
    marginBottom: 30,
    backgroundColor: "#ff4444",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  headerCart: {
    marginRight: 15,
  },
  headerBadge: {
    backgroundColor: "red",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  headerBadgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
});