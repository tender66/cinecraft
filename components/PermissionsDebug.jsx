// components/PermissionsDebug.jsx - Debug temporaire
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useProject } from '../contexts/ProjectContext';
import { usePermissions } from '../app/services/permissionsManager';
import { AlertCircle, User, Shield } from 'lucide-react-native';

const PermissionsDebug = () => {
  const { user } = useAuth();
  const { currentProject } = useProject();
  const { permissions, loading, canEdit, canPublish, role } = usePermissions();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AlertCircle size={20} color="#f59e0b" />
        <Text style={styles.title}>Debug Permissions</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 Utilisateur</Text>
        <Text style={styles.debugText}>ID: {user?.uid || 'Non connecté'}</Text>
        <Text style={styles.debugText}>Email: {user?.email || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎬 Projet</Text>
        <Text style={styles.debugText}>ID: {currentProject?.id || 'Aucun projet'}</Text>
        <Text style={styles.debugText}>Nom: {currentProject?.name || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔒 Permissions</Text>
        <Text style={styles.debugText}>Loading: {loading ? 'Oui' : 'Non'}</Text>
        <Text style={styles.debugText}>Role: {role || 'Aucun'}</Text>
        <Text style={styles.debugText}>Can Edit: {canEdit ? '✅ Oui' : '❌ Non'}</Text>
        <Text style={styles.debugText}>Can Publish: {canPublish ? '✅ Oui' : '❌ Non'}</Text>
        <Text style={styles.debugText}>
          Permissions Object: {JSON.stringify(permissions, null, 2)}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🛠️ Actions recommandées</Text>
        {!user?.uid && (
          <Text style={styles.recommendation}>❌ Utilisateur non connecté</Text>
        )}
        {!currentProject?.id && (
          <Text style={styles.recommendation}>❌ Aucun projet sélectionné</Text>
        )}
        {user?.uid && currentProject?.id && !canEdit && (
          <Text style={styles.recommendation}>
            ⚠️ Utilisateur non membre de l'équipe ou permissions insuffisantes
          </Text>
        )}
        {canEdit && (
          <Text style={styles.recommendationSuccess}>✅ Permissions OK</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fef3c7',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 6,
  },
  debugText: {
    fontSize: 12,
    color: '#92400e',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  recommendation: {
    fontSize: 13,
    color: '#dc2626',
    marginBottom: 4,
  },
  recommendationSuccess: {
    fontSize: 13,
    color: '#16a34a',
    marginBottom: 4,
  },
});

export default PermissionsDebug;