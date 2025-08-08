// app/account/settings.jsx - Page séparée pour les paramètres avancés
import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  User, Settings, Shield, Edit3, Eye, Trash2, FileText, Calendar,
  Users, Camera, MapPin, Clock, ChevronRight, ArrowLeft
} from 'lucide-react-native';
import PageHeader from '../../../components/PageHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { usePermissions } from '../../services/permissionsManager';

const AccountSettings = () => {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { permissions, updateUserPermissions, loading } = usePermissions();
  
  // État local pour les permissions (pour preview avant sauvegarde)
  const [localPermissions, setLocalPermissions] = useState({
    canEdit: false,
    canCreate: false,
    canDelete: false,
    canPublish: false,
    canManageUsers: false,
    canViewAllProjects: false,
    canManageProjects: false,
    canAccessReports: false,
    ...permissions
  });

  useEffect(() => {
    if (permissions) {
      setLocalPermissions({
        canEdit: false,
        canCreate: false,
        canDelete: false,
        canPublish: false,
        canManageUsers: false,
        canViewAllProjects: false,
        canManageProjects: false,
        canAccessReports: false,
        ...permissions
      });
    }
  }, [permissions]);

  const handlePermissionChange = (permission, value) => {
    setLocalPermissions(prev => ({
      ...prev,
      [permission]: value
    }));
  };

  const savePermissions = async () => {
    try {
      await updateUserPermissions(user.uid, localPermissions);
      Alert.alert('Succès', 'Permissions mises à jour avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à jour les permissions');
      console.error('Erreur permissions:', error);
    }
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Permissions par défaut',
      'Appliquer les permissions par défaut pour un utilisateur standard ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Appliquer',
          onPress: () => {
            const defaultPermissions = {
              canEdit: true,
              canCreate: true,
              canDelete: false,
              canPublish: true,
              canManageUsers: false,
              canViewAllProjects: true,
              canManageProjects: false,
              canAccessReports: false
            };
            setLocalPermissions(defaultPermissions);
          }
        }
      ]
    );
  };

  const PermissionItem = ({ icon: Icon, title, description, permission, value, color = "#3b82f6" }) => (
    <View style={styles.permissionItem}>
      <View style={styles.permissionInfo}>
        <View style={styles.permissionHeader}>
          <Icon size={20} color={color} />
          <Text style={styles.permissionTitle}>{title}</Text>
        </View>
        <Text style={styles.permissionDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(newValue) => handlePermissionChange(permission, newValue)}
        trackColor={{ false: '#d1d5db', true: `${color}40` }}
        thumbColor={value ? color : '#9ca3af'}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <PageHeader
        title="Paramètres Avancés"
        subtitle="Permissions et sécurité"
        backgroundColor="#6366f1"
        showCurrentProject={false}
        rightComponent={
          <TouchableOpacity style={styles.saveButton} onPress={savePermissions}>
            <Text style={styles.saveButtonText}>Sauvegarder</Text>
          </TouchableOpacity>
        }
        leftComponent={
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <ArrowLeft size={20} color="white" />
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        {/* Section Profil Résumé */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profil Utilisateur</Text>
          
          <View style={styles.profileCard}>
            <View style={styles.profileInfo}>
              <User size={24} color="#6b7280" />
              <View style={styles.profileText}>
                <Text style={styles.profileName}>{user?.displayName || 'Utilisateur'}</Text>
                <Text style={styles.profileEmail}>{user?.email}</Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.editProfileButton}
              onPress={() => router.push('/account')}
            >
              <Edit3 size={16} color="#6366f1" />
              <Text style={styles.editProfileText}>Modifier</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Permissions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Permissions</Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetToDefaults}>
              <Text style={styles.resetButtonText}>Défaut</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.sectionSubtitle}>
            Configurez vos permissions pour accéder aux différentes fonctionnalités
          </Text>

          <View style={styles.permissionsCard}>
            {/* Permissions de base */}
            <Text style={styles.permissionGroup}>Actions de base</Text>
            
            <PermissionItem
              icon={Eye}
              title="Consultation"
              description="Voir les call sheets et données du projet"
              permission="canView"
              value={true}
              color="#10b981"
            />
            
            <PermissionItem
              icon={Edit3}
              title="Modification"
              description="Modifier les call sheets existantes"
              permission="canEdit"
              value={localPermissions.canEdit}
              color="#3b82f6"
            />
            
            <PermissionItem
              icon={FileText}
              title="Création"
              description="Créer de nouvelles call sheets"
              permission="canCreate"
              value={localPermissions.canCreate}
              color="#059669"
            />
            
            <PermissionItem
              icon={Calendar}
              title="Publication"
              description="Publier les call sheets vers l'équipe"
              permission="canPublish"
              value={localPermissions.canPublish}
              color="#0891b2"
            />
            
            <PermissionItem
              icon={Trash2}
              title="Suppression"
              description="Supprimer les call sheets"
              permission="canDelete"
              value={localPermissions.canDelete}
              color="#dc2626"
            />

            {/* Permissions avancées */}
            <Text style={[styles.permissionGroup, { marginTop: 24 }]}>Permissions avancées</Text>
            
            <PermissionItem
              icon={Users}
              title="Gestion Utilisateurs"
              description="Inviter et gérer les membres de l'équipe"
              permission="canManageUsers"
              value={localPermissions.canManageUsers}
              color="#7c3aed"
            />
            
            <PermissionItem
              icon={Camera}
              title="Gestion Projets"
              description="Créer et administrer des projets"
              permission="canManageProjects"
              value={localPermissions.canManageProjects}
              color="#ea580c"
            />
            
            <PermissionItem
              icon={MapPin}
              title="Accès Global"
              description="Voir tous les projets de l'organisation"
              permission="canViewAllProjects"
              value={localPermissions.canViewAllProjects}
              color="#0d9488"
            />
            
            <PermissionItem
              icon={Settings}
              title="Rapports Avancés"
              description="Accéder aux statistiques et rapports"
              permission="canAccessReports"
              value={localPermissions.canAccessReports}
              color="#7c2d12"
            />
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              style={styles.savePermissionsButton} 
              onPress={savePermissions}
              disabled={loading}
            >
              <Shield size={16} color="white" />
              <Text style={styles.savePermissionsText}>
                {loading ? 'Sauvegarde...' : 'Appliquer Permissions'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Sécurité */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sécurité</Text>
          
          <TouchableOpacity style={styles.securityItem}>
            <Shield size={20} color="#6b7280" />
            <Text style={styles.securityText}>Changer le mot de passe</Text>
            <ChevronRight size={16} color="#9ca3af" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.securityItem, styles.signOutItem]} 
            onPress={() => {
              Alert.alert(
                'Déconnexion',
                'Êtes-vous sûr de vouloir vous déconnecter ?',
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Déconnexion', style: 'destructive', onPress: signOut }
                ]
              );
            }}
          >
            <Text style={styles.signOutText}>Se déconnecter</Text>
          </TouchableOpacity>
        </View>

        {/* Debug Info */}
        <View style={styles.debugSection}>
          <Text style={styles.debugTitle}>Debug - Permissions Actuelles</Text>
          <View style={styles.debugContent}>
            <Text style={styles.debugText}>
              {JSON.stringify(permissions, null, 2)}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  saveButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Sections
  section: {
    marginBottom: 24,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  
  resetButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  
  resetButtonText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  
  // Profile Card
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  profileText: {
    marginLeft: 12,
  },
  
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  
  editProfileText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '500',
  },
  
  // Permissions
  permissionsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  
  permissionGroup: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  
  permissionInfo: {
    flex: 1,
    marginRight: 16,
  },
  
  permissionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  
  permissionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginLeft: 8,
  },
  
  permissionDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  
  // Actions
  actionsRow: {
    marginTop: 16,
  },
  
  savePermissionsButton: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  
  savePermissionsText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Security
  securityItem: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  
  securityText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  
  signOutItem: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  
  signOutText: {
    flex: 1,
    fontSize: 16,
    color: '#dc2626',
    fontWeight: '500',
    textAlign: 'center',
  },
  
  // Debug
  debugSection: {
    marginTop: 24,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
  },
  
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  
  debugContent: {
    backgroundColor: '#1f2937',
    borderRadius: 4,
    padding: 8,
  },
  
  debugText: {
    fontSize: 10,
    color: '#d1d5db',
    fontFamily: 'monospace',
  },
});

export default AccountSettings;