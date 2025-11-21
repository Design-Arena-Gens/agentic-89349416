import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from './src/context/AuthContext';
import { CartContext } from './src/context/CartContext';

// Auth Screens
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
import PhoneLoginScreen from './src/screens/Auth/PhoneLoginScreen';
import ForgotPasswordScreen from './src/screens/Auth/ForgotPasswordScreen';

// Main Screens
import HomeScreen from './src/screens/Home/HomeScreen';
import CategoryScreen from './src/screens/Category/CategoryScreen';
import ProductDetailScreen from './src/screens/Product/ProductDetailScreen';
import CartScreen from './src/screens/Cart/CartScreen';
import ProfileScreen from './src/screens/Profile/ProfileScreen';
import AddressesScreen from './src/screens/Profile/AddressesScreen';
import OrdersScreen from './src/screens/Orders/OrdersScreen';
import FavoritesScreen from './src/screens/Favorites/FavoritesScreen';
import SearchScreen from './src/screens/Search/SearchScreen';
import CheckoutScreen from './src/screens/Checkout/CheckoutScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: { paddingBottom: 5, height: 60 },
        headerShown: false
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color }) => <span style={{ fontSize: 24 }}>🏠</span>
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          title: 'بحث',
          tabBarIcon: ({ color }) => <span style={{ fontSize: 24 }}>🔍</span>
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: 'طلباتي',
          tabBarIcon: ({ color }) => <span style={{ fontSize: 24 }}>📦</span>
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'حسابي',
          tabBarIcon: ({ color }) => <span style={{ fontSize: 24 }}>👤</span>
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');

      if (token && userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (token: string, userData: any) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setUser(null);
    setCart([]);
  };

  const addToCart = (product: any, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);

      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prevCart, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  if (loading) {
    return null; // Add loading screen if needed
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateCartQuantity, clearCart }}>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {!user ? (
              <>
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
                <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
              </>
            ) : (
              <>
                <Stack.Screen name="Home" component={HomeTabs} />
                <Stack.Screen name="Category" component={CategoryScreen} />
                <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
                <Stack.Screen name="Cart" component={CartScreen} />
                <Stack.Screen name="Checkout" component={CheckoutScreen} />
                <Stack.Screen name="Addresses" component={AddressesScreen} />
                <Stack.Screen name="Favorites" component={FavoritesScreen} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}
