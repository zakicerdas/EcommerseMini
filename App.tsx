import React from 'react';
import { LinkingOptions, NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './screens/Auth/LoginScreen';
import DrawerNavigator from './navigation/drawerNavigator';
import ProtectedRoute from './components/ProtectedRoute';

const Stack = createNativeStackNavigator();


const linking: LinkingOptions<any> = {
  prefixes: ['https://ecommerceapp://'],
  config: {
    screens: {
      Login: 'login',
      
      MainApp: {
        screens: {
          Home: {
            screens: {
              HomeMain: 'home',
              ProductDetail: 'produk/:id',
            },
          },
          Profile: 'profil',
          Checkout: 'keranjang',
          
          Favorites: 'favorit',
          Settings: 'pengaturan',
        },
      },
    },
  },
};

function MainApp() {
  return (
    <ProtectedRoute>
      <DrawerNavigator />
    </ProtectedRoute>
  );
}

function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <Stack.Screen name="MainApp" component={MainApp} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <NavigationContainer 
          linking={linking}>
            <AppNavigator />
          </NavigationContainer>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}