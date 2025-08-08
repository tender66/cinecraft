// app/settings.jsx
import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getAuth, deleteUser, signOut } from 'firebase/auth';
import { 
  Moon, 
  Bell, 
  Globe, 
  User, 
  Shield, 
  HelpCircle, 
  LogOut,
  Trash2,
  ChevronRight,
  Mail,
  Lock
} from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';
import CustomModal from '../../components/CustomModal';

const SettingsScreen = () => {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;
  
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState('fr');
  
  // États pour les modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');

  const toggleTheme = () => setIsDarkTheme(prev => !prev);
  const toggleNotifications = () => setNotificationsEnabled(prev => !prev);

  const handleDeleteAccount = async () => {
    try {
      await deleteUser(user);
      setModalTitle('Compte supprimé');
      setModalMessage('Votre compte a été supprimé avec succès. Vous allez être redirigé vers la page de connexion.');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Delete account error:', error);
      setModalTitle('Erreur de suppression');
      setModalMessage(`Impossible de supprimer le compte: ${error.message}`);
      setShowErrorModal(true);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setModalTitle('Déconnexion réussie');
      setModalMessage('Vous avez été déconnecté avec succès.');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Logout error:', error);
      setModalTitle('Erreur de déconnexion');
      setModalMessage(`Impossible de se déconnecter: ${error.message}`);
      setShowErrorModal(true);
    }
  };

  const SettingItem = ({ icon, label, children, onPress, showArrow = false }) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={styles.iconContainer}>
          {icon}
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <View style={styles.settingRight}>
        {children}
        {showArrow && <ChevronRight size={20} color="#9ca3af" />}
      </View>
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Paramètres"
        subtitle="Gérez vos préférences et votre compte"
        showCurrentProject={false}
        backgroundColor="#6b7280"
        rightComponent={
          <TouchableOpacity 
            style={styles.helpButton}
            onPress={() => {
              // Naviguer vers l'aide
              router.push('/help');
            }}
          >
            <HelpCircle size={20} color="white" />
          </TouchableOpacity>
        }
        onProjectPress={() => {
          // Naviguer vers les paramètres du projet
          router.push('/project/settings');
        }}
      >
        {/* Informations utilisateur dans le header */}
        {user && (
          <View style={styles.userInfo}>
            <View style={styles.userAvatar}>
              <User size={20} color="white" />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>
                {user.displayName || 'Utilisateur'}
              </Text>
              <Text style={styles.userEmail}>
                {user.email}
              </Text>
            </View>
          </View>
        )}
      </PageHeader>

      <View style={styles.content}>
        {/* Section Apparence */}
        <SectionHeader title="Apparence" />
        <View style={styles.section}>
          <SettingItem
            icon={<Moon size={20} color="#6b7280" />}
            label="Thème sombre"
          >
            <Switch 
              value={isDarkTheme} 
              onValueChange={toggleTheme}
              trackColor={{ false: '#e5e7eb', true: '#3b82f6' }}
              thumbColor={isDarkTheme ? '#ffffff' : '#f3f4f6'}
            />
          </SettingItem>

          <SettingItem
            icon={<Globe size={20} color="#6b7280" />}
            label="Langue"
            onPress={() => {
              // Ouvrir sélecteur de langue
              console.log('Select language');
            }}
            showArrow={true}
          >
            <Text style={styles.valueText}>{language.toUpperCase()}</Text>
          </SettingItem>
        </View>

        {/* Section Notifications */}
        <SectionHeader title="Notifications" />
        <View style={styles.section}>
          <SettingItem
            icon={<Bell size={20} color="#6b7280" />}
            label="Notifications push"
          >
            <Switch 
              value={notificationsEnabled} 
              onValueChange={toggleNotifications}
              trackColor={{ false: '#e5e7eb', true: '#3b82f6' }}
              thumbColor={notificationsEnabled ? '#ffffff' : '#f3f4f6'}
            />
          </SettingItem>

          <SettingItem
            icon={<Mail size={20} color="#6b7280" />}
            label="Notifications email"
            onPress={() => {
              // Gérer notifications email
              console.log('Email notifications');
            }}
            showArrow={true}
          >
            <Text style={styles.valueText}>Activées</Text>
          </SettingItem>
        </View>

        {/* Section Compte */}
        <SectionHeader title="Compte" />
        <View style={styles.section}>
          <SettingItem
            icon={<User size={20} color="#6b7280" />}
            label="Profil utilisateur"
            onPress={() => {
              router.push('/profile');
            }}
            showArrow={true}
          >
          </SettingItem>

          <SettingItem
            icon={<Lock size={20} color="#6b7280" />}
            label="Modifier le mot de passe"
            onPress={() => {
              router.push('/change-password');
            }}
            showArrow={true}
          >
          </SettingItem>

          <SettingItem
            icon={<Shield size={20} color="#6b7280" />}
            label="Confidentialité"
            onPress={() => {
              router.push('/privacy');
            }}
            showArrow={true}
          >
          </SettingItem>
        </View>

        {/* Section Actions */}
        <SectionHeader title="Actions" />
        <View style={styles.section}>
          <SettingItem
            icon={<LogOut size={20} color="#f59e0b" />}
            label="Se déconnecter"
            onPress={() => setShowLogoutModal(true)}
          >
          </SettingItem>

          <SettingItem
            icon={<Trash2 size={20} color="#ef4444" />}
            label="Supprimer mon compte"
            onPress={() => setShowDeleteModal(true)}
          >
          </SettingItem>
        </View>

        {/* Informations app */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>CineCraft v1.0.0</Text>
          <Text style={styles.appCopyright}>© 2025 CineCraft Studios</Text>
        </View>
      </View>

      {/* Modal de confirmation de déconnexion */}
      <CustomModal
        visible={showLogoutModal}
        type="warning"
        title="Se déconnecter"
        message="Êtes-vous sûr de vouloir vous déconnecter ?"
        onClose={() => setShowLogoutModal(false)}
        primaryButton={{
          text: "Se déconnecter",
          onPress: () => {
            setShowLogoutModal(false);
            handleLogout();
          }
        }}
        secondaryButton={{
          text: "Annuler",
          onPress: () => setShowLogoutModal(false)
        }}
      />

      {/* Modal de confirmation de suppression de compte */}
      <CustomModal
        visible={showDeleteModal}
        type="error"
        title="Supprimer le compte"
        message="Cette action est irréversible. Voulez-vous vraiment supprimer votre compte ?\n\nToutes vos données seront perdues définitivement."
        onClose={() => setShowDeleteModal(false)}
        primaryButton={{
          text: "Supprimer",
          onPress: () => {
            setShowDeleteModal(false);
            handleDeleteAccount();
          }
        }}
        secondaryButton={{
          text: "Annuler",
          onPress: () => setShowDeleteModal(false)
        }}
      />

      {/* Modal de succès */}
      <CustomModal
        visible={showSuccessModal}
        type="success"
        title={modalTitle}
        message={modalMessage}
        onClose={() => {
          setShowSuccessModal(false);
          // Rediriger vers la page de connexion si nécessaire
          if (modalTitle.includes('supprimé') || modalTitle.includes('Déconnexion')) {
            router.replace('/login');
          }
        }}
        primaryButton={{
          text: "Compris",
          onPress: () => {
            setShowSuccessModal(false);
            if (modalTitle.includes('supprimé') || modalTitle.includes('Déconnexion')) {
              router.replace('/login');
            }
          }
        }}
      />

      {/* Modal d'erreur */}
      <CustomModal
        visible={showErrorModal}
        type="error"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowErrorModal(false)}
        primaryButton={{
          text: "Réessayer",
          onPress: () => setShowErrorModal(false)
        }}
        secondaryButton={{
          text: "Fermer",
          onPress: () => setShowErrorModal(false)
        }}
      />
    </ScrollView>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  // Styles pour le bouton d'aide dans le header
  helpButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  // Styles pour les informations utilisateur dans le header
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 12,
    borderRadius: 12,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  userEmail: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  
  // Contenu principal
  content: {
    padding: 16,
    paddingTop: 0,
  },
  
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 24,
    marginBottom: 12,
    marginLeft: 4,
  },
  
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 8,
    ...shadows.medium,
    elevation: 2,
  },
  
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  
  valueText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  
  appInfo: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
  },
  
  appVersion: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
    marginBottom: 4,
  },
  
  appCopyright: {
    fontSize: 12,
    color: '#9ca3af',
  },
});