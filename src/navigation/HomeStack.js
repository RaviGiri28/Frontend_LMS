// HomeStack.js

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DashboardScreen from '../screens/dashboard';
import LeadDetailScreen from '../screens/leadDetailScreen';
import NotificationsScreen from '../screens/notifications';

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeScreen"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="LeadDetail"
        component={LeadDetailScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}