import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import TransactionScreen from '../screens/TransactionScreen';
import FinanceScreen from '../screens/FinanceScreen';
import SettingScreen from '../screens/SettingScreen';
import HistoryScreen from '../screens/HistoryScreen';
import CollectionScreen from '../screens/CollectionScreen';
import ReportScreen from '../screens/ReportScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DashboardMain" component={DashboardScreen} />
    <Stack.Screen name="History" component={HistoryScreen} />
    <Stack.Screen name="Collection" component={CollectionScreen} />
    <Stack.Screen name="Report" component={ReportScreen} />
  </Stack.Navigator>
);

const TransactionStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="TransactionMain" component={TransactionScreen} />
  </Stack.Navigator>
);

const FinanceStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="FinanceMain" component={FinanceScreen} />
    <Stack.Screen name="Collection" component={CollectionScreen} />
  </Stack.Navigator>
);

const SettingStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SettingMain" component={SettingScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 12);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            switch (route.name) {
              case 'DashboardTab':
                iconName = focused ? 'grid' : 'grid-outline';
                break;
              case 'TransactionTab':
                iconName = focused ? 'swap-vertical' : 'swap-vertical-outline';
                break;
              case 'FinanceTab':
                iconName = focused ? 'cash' : 'cash-outline';
                break;
              case 'SettingTab':
                iconName = focused ? 'settings' : 'settings-outline';
                break;
            }
            return (
              <View style={[
                styles.iconWrapper,
                focused && { backgroundColor: theme.tabBarActive + '18' },
              ]}>
                <Ionicons name={iconName} size={22} color={color} />
              </View>
            );
          },
          tabBarActiveTintColor: theme.tabBarActive,
          tabBarInactiveTintColor: theme.tabBarInactive,
          tabBarStyle: {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.tabBarBorder,
            borderTopWidth: 1,
            height: 62 + bottomPadding,
            paddingBottom: bottomPadding,
            paddingTop: 8,
            elevation: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
        })}
      >
        <Tab.Screen
          name="DashboardTab"
          component={DashboardStack}
          options={{ tabBarLabel: 'Dashboard' }}
        />
        <Tab.Screen
          name="TransactionTab"
          component={TransactionStack}
          options={{ tabBarLabel: 'Transaksi' }}
        />
        <Tab.Screen
          name="FinanceTab"
          component={FinanceStack}
          options={{ tabBarLabel: 'Keuangan' }}
        />
        <Tab.Screen
          name="SettingTab"
          component={SettingStack}
          options={{ tabBarLabel: 'Setting' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  iconWrapper: {
    width: 42,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AppNavigator;
