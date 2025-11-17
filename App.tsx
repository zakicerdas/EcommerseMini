import { NavigationContainer } from "@react-navigation/native";
import { FavoritesProvider } from "./context/FavoritesContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./screens/Auth/LoginScreen";
import DrawerNavigator from "./navigation/drawerNavigator";
import ErrorBoundary from "./components/ErrorBoundary";

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
        />
      ) : (
        <Stack.Screen 
          name="App" 
          component={DrawerNavigator}
        />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
  <ErrorBoundary>
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <NavigationContainer>
            <AppNavigator/>
          </NavigationContainer>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider> 
  </ErrorBoundary>
  );
}