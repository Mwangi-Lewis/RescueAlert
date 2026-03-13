// src/navigation/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAppContext } from '../context/AppContext';

import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import CrashDetectedScreen from '../screens/CrashDetectedScreen';
import AlertSentScreen from '../screens/AlertSentScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Profile: undefined;
  CrashDetected: undefined;
  AlertSent: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { appStatus } = useAppContext();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {appStatus === 'onboarding' ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : appStatus === 'crash_detected' ? (
          <Stack.Screen name="CrashDetected" component={CrashDetectedScreen} />
        ) : appStatus === 'alert_sent' ? (
          <Stack.Screen name="AlertSent" component={AlertSentScreen} />
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
