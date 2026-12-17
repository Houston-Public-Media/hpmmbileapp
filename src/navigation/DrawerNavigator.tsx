import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import BottomTabNavigator from './BottomTabNavigator';
import SettingsScreen from '../screens/ProfileScreen';
import { Header } from '../components/Header';
import { HPMHeader } from '../components/hpmHeader';
import { color } from '../utils/colorUtils';
import HPMBottomTabNavigator from './HPMBottomTabNavigator';

const Drawer = createDrawerNavigator();

const DrawerNavigator = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: true,
      drawerType: 'slide',
      drawerStyle: { width: 220 },
    }}
  >
    <Drawer.Screen
      name="Main"
      component={BottomTabNavigator}
      options={({ route }) => {
        const activeScreen =
          getFocusedRouteNameFromRoute(route) ?? 'Home';

        const isHpmScreen = activeScreen === 'HPM+';

        return {
          header: () =>
            isHpmScreen ? <HPMHeader /> : <Header />,
         	sceneStyle: { backgroundColor: isHpmScreen ? '#FFFFFF' : color.dark, },
        };
      }}
    />

    <Drawer.Screen
      name="Settings"
      component={SettingsScreen}
      options={{
        header: () => <Header />,
        sceneStyle: {
          backgroundColor: color.dark,
        },
      }}
    />
  </Drawer.Navigator>
);

export default DrawerNavigator;