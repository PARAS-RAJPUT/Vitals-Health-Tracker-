import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { HealthTrackerScreen } from '@/screens/HealthTrackerScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { VitalDetailScreen } from '@/screens/VitalDetailScreen';

const Tab = createBottomTabNavigator();
const HistoryStack = createNativeStackNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bgElevated,
    border: colors.border,
    primary: colors.pulse,
    text: colors.textPrimary,
  },
};

function HistoryStackNavigator() {
  return (
    <HistoryStack.Navigator screenOptions={{ headerShown: false }}>
      <HistoryStack.Screen name="HistoryList" component={HistoryScreen} />
      <HistoryStack.Screen name="VitalDetail" component={VitalDetailScreen} />
    </HistoryStack.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: { backgroundColor: colors.bgElevated, borderTopColor: colors.border },
          tabBarActiveTintColor: colors.pulse,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarIcon: ({ color, size }) => {
            const iconName = route.name === 'Tracker' ? 'pulse' : 'time-outline';
            return <Ionicons name={iconName as any} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Tracker" component={HealthTrackerScreen} />
        <Tab.Screen name="History" component={HistoryStackNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
