import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API URL Configuration
// For Android Emulator: use 'http://10.0.2.2:8000'
// For iOS Simulator: use 'http://localhost:8000'
// For Physical Device: use your computer's IP address (e.g., 'http://192.168.1.100:8000')
// Find your IP: Windows: ipconfig | Mac/Linux: ifconfig

let API_BASE_URL = 'http://localhost:8000';

// Your computer's IP address (found via ipconfig)
const COMPUTER_IP = '192.168.1.4';

if (Platform.OS === 'android') {
  // For Android emulator, use 10.0.2.2
  // For physical Android device, use your computer's IP
  // Change __DEV__ check based on your testing method:
  // - Emulator: use 'http://10.0.2.2:8000'
  // - Physical device: use your computer's IP
  API_BASE_URL = `http://${COMPUTER_IP}:8000`; // Using your computer's IP
} else if (Platform.OS === 'ios') {
  // For iOS simulator, use localhost
  // For physical iOS device, use your computer's IP
  API_BASE_URL = `http://${COMPUTER_IP}:8000`; // Using your computer's IP
}

console.log('API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;
