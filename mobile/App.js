import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import PrescriptionsScreen from './src/screens/PrescriptionsScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import HealthScreen from './src/screens/HealthScreen';
import PharmacyScreen from './src/screens/PharmacyScreen';
import ConsultationsScreen from './src/screens/ConsultationsScreen';
import PrescriptionDetailScreen from './src/screens/PrescriptionDetailScreen';
import AddPrescriptionScreen from './src/screens/AddPrescriptionScreen';
import VideoCallScreen from './src/screens/VideoCallScreen';
import BookConsultationScreen from './src/screens/BookConsultationScreen';

import { AuthProvider, useAuth } from './src/context/AuthContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Prescriptions') {
            iconName = 'description';
          } else if (route.name === 'Reminders') {
            iconName = 'notifications';
          } else if (route.name === 'Health') {
            iconName = 'favorite';
          } else if (route.name === 'Pharmacy') {
            iconName = 'local-pharmacy';
          } else if (route.name === 'Consultations') {
            iconName = 'medical-services';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: 'gray',
        headerShown: true,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Prescriptions" component={PrescriptionsScreen} />
      <Tab.Screen name="Reminders" component={RemindersScreen} />
      <Tab.Screen name="Health" component={HealthScreen} />
      <Tab.Screen name="Pharmacy" component={PharmacyScreen} />
      <Tab.Screen name="Consultations" component={ConsultationsScreen} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen 
              name="PrescriptionDetail" 
              component={PrescriptionDetailScreen}
              options={{ headerShown: true, title: 'Prescription Details' }}
            />
            <Stack.Screen 
              name="AddPrescription" 
              component={AddPrescriptionScreen}
              options={{ headerShown: true, title: 'Add Prescription' }}
            />
            <Stack.Screen 
              name="VideoCall" 
              component={VideoCallScreen}
              options={{ headerShown: false, gestureEnabled: false }}
            />
            <Stack.Screen 
              name="BookConsultation" 
              component={BookConsultationScreen}
              options={{ headerShown: true, title: 'Book Consultation' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <PaperProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}
