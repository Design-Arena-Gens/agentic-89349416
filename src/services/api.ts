import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (email: string, password: string, name: string, phone?: string) =>
    api.post('/auth/register', { email, password, name, phone }),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  sendOTP: (phone: string) =>
    api.post('/auth/send-otp', { phone }),

  verifyOTP: (otpId: string, code: string, phone: string, name?: string) =>
    api.post('/auth/verify-otp', { otpId, code, phone, name }),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (otpId: string, code: string, email: string, newPassword: string) =>
    api.post('/auth/reset-password', { otpId, code, email, newPassword })
};

// User API
export const userAPI = {
  getProfile: () => api.get('/user/profile'),

  updateProfile: (data: any) => api.put('/user/profile', data),

  deleteAccount: () => api.delete('/user/account'),

  getAddresses: () => api.get('/user/addresses'),

  addAddress: (address: any) => api.post('/user/addresses', address),

  updateAddress: (id: string, address: any) => api.put(`/user/addresses/${id}`, address),

  deleteAddress: (id: string) => api.delete(`/user/addresses/${id}`)
};

// Products API
export const productsAPI = {
  getCategories: () => api.get('/categories'),

  getProducts: (params?: any) => api.get('/products', { params }),

  getMostOrdered: () => api.get('/products/most-ordered'),

  getRecommended: () => api.get('/products/recommended'),

  getProductById: (id: string) => api.get(`/products/${id}`)
};

// Offers API
export const offersAPI = {
  getOffers: () => api.get('/offers')
};

// Orders API
export const ordersAPI = {
  createOrder: (orderData: any) => api.post('/orders', orderData),

  getOrders: () => api.get('/orders'),

  getOrderById: (id: string) => api.get(`/orders/${id}`)
};

// Favorites API
export const favoritesAPI = {
  addFavorite: (orderId: string) => api.post('/favorites', { order_id: orderId }),

  getFavorites: () => api.get('/favorites'),

  deleteFavorite: (id: string) => api.delete(`/favorites/${id}`)
};

export default api;
