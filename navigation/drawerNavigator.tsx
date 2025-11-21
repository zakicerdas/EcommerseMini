import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import BottomTabs from "./BottomTabs";
import ProfileScreen from "../screens/drawer/ProfileScreen";
import CheckoutScreen from "../screens/drawer/CheckoutScreen";
import AddProductScreen from "../screens/home/AddProductScreen"; 
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import MyProductsScreen from "../screens/home/MyProductScreen";

const Drawer = createDrawerNavigator();

function CustomDrawerContent({ navigation }: any) {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();

  const totalItems = getTotalItems ? getTotalItems() : 0;

  const handleLogout = () => {
    logout();
    navigation.closeDrawer();
  };

  return (
    <View style={styles.drawerContainer}>
      <View style={styles.userSection}>
        <Text style={styles.userName}>Hello, {user?.name}!</Text>
      </View>

      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.drawerText}>🏠 Home</Text>
      </TouchableOpacity>

      {/* ✅ TAMBAH MENU ADD PRODUCT */}
      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("AddProduct")}
      >
        <Text style={styles.drawerText}>➕ Add Product</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.drawerItem}
        onPress={() => navigation.navigate("MyProducts")}
      >
        <Text style={styles.drawerText}>📦 My Products</Text>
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
          {totalItems > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{totalItems}</Text>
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

function HeaderLeftWithCartAndMenu({ navigation }: any) {
  const { getTotalItems } = useCart();
  
  const totalItems = getTotalItems ? getTotalItems() : 0;

  return (
    <View style={styles.headerLeftContainer}>
      {/* Hamburger Menu */}
      <TouchableOpacity 
        style={styles.menuButton}
        onPress={() => navigation.openDrawer()}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>

      {/* Cart Badge dengan Safety Check */}
      {totalItems > 0 && (
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{totalItems}</Text>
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
        drawerPosition: "left",
        drawerType: "front",
        headerStyle: {
          backgroundColor: "#1E90FF",
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
        drawerStyle: {
          width: 300,
        },
      }}
    >
      <Drawer.Screen 
        name="Home" 
        component={BottomTabs}
        options={({ navigation }) => ({ 
          title: "Mini Store",
          headerLeft: () => <HeaderLeftWithCartAndMenu navigation={navigation} />
        })}
      />
      
      {/* ✅ TAMBAH SCREEN ADD PRODUCT */}
      <Drawer.Screen 
        name="AddProduct" 
        component={AddProductScreen}
        options={({ navigation }) => ({ 
          title: "Add New Product",
          headerLeft: () => <HeaderLeftWithCartAndMenu navigation={navigation} />
        })}
      />
      
      {/* ✅ TAMBAH SCREEN MY PRODUCTS */}
      <Drawer.Screen 
        name="MyProducts" 
        component={MyProductsScreen}
        options={({ navigation }) => ({ 
          title: "My Products",
          headerLeft: () => <HeaderLeftWithCartAndMenu navigation={navigation} />
        })}
      />
      
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={({ navigation }) => ({ 
          title: "Profile",
          headerLeft: () => <HeaderLeftWithCartAndMenu navigation={navigation} />
        })}
      />
      <Drawer.Screen 
        name="Checkout" 
        component={CheckoutScreen}
        options={({ navigation }) => ({ 
          title: "Checkout",
          headerLeft: () => <HeaderLeftWithCartAndMenu navigation={navigation} />
        })}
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
  headerLeftContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 15,
  },
  menuButton: {
    marginRight: 15,
    padding: 5,
  },
  menuIcon: {
    fontSize: 20,
    color: "white",
    fontWeight: "bold",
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