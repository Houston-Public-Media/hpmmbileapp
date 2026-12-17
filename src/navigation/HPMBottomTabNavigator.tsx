import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet,} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from "@react-native-vector-icons/ionicons";

import HomeScreen from '../screens/ListenLiveScreen';
import LiveScreen from '../screens/WatchLiveScreen';
import MyListScreen from '../screens/PodcastScreen';
import SearchScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const icons = {
  Home: 'home',
  Live: 'radio-outline',
  'My List': 'add',
  Search: 'search',
} as const;

function HPMTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabContainer}>
      <View style={styles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const label = route.name;

          const iconName = icons[label as keyof typeof icons];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && styles.activeTab,
              ]}
              activeOpacity={0.8}
            >
              <Ionicons
                name={iconName as any}
                size={24}
                color="#FFFFFF"
              />

              <Text style={styles.tabLabel}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function HPMBottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <HPMTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Live" component={LiveScreen} />
      <Tab.Screen name="My List" component={MyListScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    paddingHorizontal: 0,
  },

  tabBar: {
    height: 64,
    backgroundColor: 'hsla(0, 0%, 51%, 0.92)',
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },

  tabItem: {
    flex: 1,
    height: 56,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },

  activeTab: {
    backgroundColor: 'rgba(255,255,255,0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  tabLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
});
