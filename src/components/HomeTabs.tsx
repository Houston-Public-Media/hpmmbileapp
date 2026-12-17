import React, {useState} from 'react';
import { View, Text, TouchableOpacity, StyleSheet, } from 'react-native';

export default function HomeTabs() {
  const [selectedTab, setSelectedTab] = useState('Featured');
  const tabs = ['Featured', 'Shows', 'Movies'];
  return (
    <View style={styles.container}>
      {tabs.map(tab => (
        <TouchableOpacity
          key={tab}
          activeOpacity={0.8}
          onPress={() => setSelectedTab(tab)}
          style={[
            styles.button,
            selectedTab === tab && styles.activeTab,
          ]}>
          <Text
            style={[
              styles.buttonText,
              selectedTab === tab && styles.activeText,
            ]}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    paddingHorizontal: 26,
    paddingVertical: 22,
    gap: 12,
  },

  button: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#666666',
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeTab: {
    backgroundColor: '#414141',
    borderColor: '#FFFFFF',
    borderWidth: 0.5,
  },

  buttonText: {
    color: '#AAAAAA',
    fontSize: 14,
  },

  activeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});