// app/_layout.jsx
import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { ProjectProvider } from '../contexts/ProjectContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PermissionsProvider } from './services/permissionsManager';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PermissionsProvider>
          <ProjectProvider>
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            />
          </ProjectProvider>
        </PermissionsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
