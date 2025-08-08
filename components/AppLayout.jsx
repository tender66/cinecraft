// components/AppLayout.jsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { Film, Calendar, Users, Settings } from 'lucide-react-native';

const tabs = [
  { key: 'projects', label: 'Projets', icon: Calendar, route: '/projects' },
  { key: 'team', label: 'Équipe', icon: Users, route: '/team' },
  { key: 'settings', label: 'Paramètres', icon: Settings, route: '/settings' },
];

export default function AppLayout({ children }) {
  const router = useRouter();
  const segments = useSegments();

  // Détecte l’onglet actif selon l’url
  const activeTab = segments[0] || 'projects';

  const handleTabPress = (route) => {
    router.push(route);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
   

      {/* Contenu */}
      <View style={styles.content}>{children}</View>

      {/* Menu bottom */}
      <View style={styles.tabBar}>
        {tabs.map(({ key, label, icon: Icon, route }) => (
          <TouchableOpacity
            key={key}
            style={styles.tabButton}
            onPress={() => handleTabPress(route)}
          >
            <Icon
              size={24}
              color={activeTab === key ? '#8B5CF6' : '#9CA3AF'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === key ? styles.activeLabel : null,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomColor: '#E5E7EB',
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#8B5CF6',
    marginLeft: 8,
  },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopColor: '#E5E7EB',
    borderTopWidth: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  tabButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  activeLabel: {
    color: '#8B5CF6',
    fontWeight: '700',
  },
});
